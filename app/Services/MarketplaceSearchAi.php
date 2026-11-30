<?php

namespace App\Services;

use App\Models\Store;
use App\Support\FahberUniverses;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Recherche en langage courant de ConnectlyX : « un coach sportif à domicile à Louis,
 * le soir, moins de 10 000 F » devient des filtres (univers, mots, ville, moment, prix,
 * profil) et une phrase de réponse. L'IA (Claude, clé ClientlyX) interprète quand elle
 * est activée ; sinon, une lecture par mots-clés fait le même travail, en plus simple.
 * Elle ne cite jamais d'entreprise : la liste vient des données de la marketplace.
 */
class MarketplaceSearchAi
{
    /** Mots courants → univers (en plus des métiers de FahberUniverses). */
    private const WORDS = [
        'eclat' => ['coiff', 'tresse', 'perruque', 'barb', 'ongle', 'manucure', 'pedicure', 'maquill', 'cils', 'sourcil', 'beaute', 'epilation', 'locks', 'visage', 'esthetique', 'henne', 'tatou'],
        'energie' => ['sport', 'coach', 'fitness', 'muscu', 'gym', 'danse', 'yoga', 'pilates', 'boxe', 'karate', 'judo', 'natation', 'crossfit', 'courir', 'maigrir', 'perdre du poids', 'forme'],
        'vitalite' => ['massage', 'spa', 'kine', 'osteo', 'dent', 'nutrition', 'diet', 'manger', 'opticien', 'lunettes', 'dos', 'stress', 'relax', 'sante', 'bien-etre', 'bien etre', 'prenatal', 'bebe', 'psy'],
        'image' => ['photo', 'video', 'shooting', 'mariage', 'contenu', 'graphiste', 'logo', 'styliste', 'couture', 'tenue', 'image'],
    ];

    /** Mots qui ne disent rien du service cherché. */
    private const STOP = ['je', 'cherche', 'recherche', 'besoin', 'veux', 'voudrais', 'un', 'une', 'des', 'de', 'du', 'la', 'le', 'les', 'a', 'au', 'aux', 'pour', 'mon', 'ma', 'mes', 'sur', 'avec', 'pas', 'trop', 'cher', 'chere', 'bon', 'bonne', 'qui', 'quelqu', 'quelquun', 'moins', 'plus', 'que', 'soir', 'ce', 'cette', 'matin', 'demain', 'aujourd', 'hui', 'samedi', 'dimanche', 'maintenant', 'domicile', 'chez', 'moi', 'pres', 'proche', 'fcfa', 'francs', 'f', 'et', 'ou', 'en', 'dans', 'svp', 'stp', 'bonjour', 'salut', 'quel', 'quelle', 'trouver', 'faire', 'est', 'il', 'y', 'comment', 'pourquoi', 'quoi', 'conseil', 'conseils', 'astuce', 'astuces', 'garder', 'longtemps', 'faut', 'dois', 'peux', 'avoir', 'bien', 'mieux', 'meilleur', 'meilleure', 'quels', 'quelles', 'mes', 'nos', 'vos', 'tes', 'apres', 'avant', 'tous', 'jours', 'chaque', 'aide', 'aider', 'routine'];

    /**
     * @return array{message: string, advice: ?string, filters: array{univers: ?string, q: string, ville: ?string, quand: ?string, prix: ?int, type: ?string}, ai: bool}
     */
    public function ask(string $text): array
    {
        $text = trim(Str::limit($text, 300, ''));
        $cities = Store::query()->whereNotNull('city')->distinct()->pluck('city')->filter()->values()->all();
        $filters = $this->read($text, $cities);
        $ai = false;

        if ($this->aiAvailable()) {
            try {
                $filters = array_merge($filters, array_filter($this->aiRead($text, $cities), fn ($v) => $v !== null && $v !== ''));
                $ai = true;
            } catch (\Throwable $e) {
                Log::info('ConnectlyX : recherche IA indisponible, lecture par mots-clés', ['error' => $e->getMessage()]);
            }
        }

        // Demande de conseil (« comment… », « quel… », « conseil… ») : un conseil court, puis les pros.
        $advice = $this->wantsAdvice($text) ? $this->advice($text, $filters['univers']) : null;

        $message = $advice !== null ? 'Pour aller plus loin, voici des pros près de chez vous.' : $this->message($filters);

        return ['message' => $message, 'advice' => $advice, 'filters' => $filters, 'ai' => $ai];
    }

    private function aiAvailable(): bool
    {
        return (bool) config('clientlyx_ai.enabled') && filled(config('clientlyx_ai.anthropic_key'));
    }

    /** Lecture par mots-clés (toujours disponible). */
    private function read(string $text, array $cities): array
    {
        $n = Str::of(Str::ascii(mb_strtolower($text)))->replaceMatches('/[^a-z0-9 \-]/', ' ')->squish()->value();

        $univers = null;
        foreach (FahberUniverses::ALL as $key => $u) {
            foreach ($u['metiers'] as $m) {
                if (str_contains($n, Str::ascii(mb_strtolower($m)))) {
                    $univers = $key;
                    break 2;
                }
            }
        }
        if ($univers === null) {
            foreach (self::WORDS as $key => $words) {
                foreach ($words as $w) {
                    if (str_contains($n, $w)) {
                        $univers = $key;
                        break 2;
                    }
                }
            }
        }

        $ville = null;
        foreach ($cities as $c) {
            if (str_contains($n, Str::ascii(mb_strtolower((string) $c)))) {
                $ville = $c;
                break;
            }
        }

        $prix = null;
        if (preg_match('/(?:moins de|max(?:imum)?|budget|pas plus de|jusqu a)\s*([0-9][0-9 .]*)\s*(k|mille)?/', $n, $m)) {
            $prix = (int) preg_replace('/\D/', '', $m[1]) * (! empty($m[2]) ? 1000 : 1);
        }

        $quand = match (true) {
            (bool) preg_match('/\b(maintenant|tout de suite|urgent)\b/', $n) => 'now',
            (bool) preg_match('/\b(ce soir|le soir|soiree|apres 18)\b/', $n) => 'evening',
            str_contains($n, 'samedi') => 'sat',
            str_contains($n, 'dimanche') => 'sun',
            default => null,
        };

        $type = preg_match('/\b(domicile|chez moi|independant|en ligne)\b/', $n) ? 'coach' : null;

        $words = array_values(array_filter(explode(' ', $n), fn ($w) => strlen($w) > 2 && ! in_array($w, self::STOP, true) && ! is_numeric($w)
            && ($ville === null || ! str_contains(Str::ascii(mb_strtolower($ville)), $w))));
        $q = implode(' ', array_slice($words, 0, 3));

        return ['univers' => $univers, 'q' => $q, 'ville' => $ville, 'quand' => $quand, 'prix' => $prix ?: null, 'type' => $type];
    }

    /** Lecture par l'IA : JSON strict, valeurs vérifiées avant usage. */
    private function aiRead(string $text, array $cities): array
    {
        $system = 'Tu analyses une recherche de service local (beauté, sport, santé, image) sur ConnectlyX. '
            .'Réponds UNIQUEMENT par un objet JSON : {"univers": "eclat|energie|vitalite|image|null", "q": "1 à 3 mots du service cherché", '
            .'"ville": "une ville de la liste ou null", "quand": "now|evening|sat|sun|null", "prix": nombre max en FCFA ou null, "type": "coach si à domicile/indépendant sinon null"}. '
            .'Éclat = beauté (coiffure, ongles, maquillage) ; Énergie = sport, danse, coach ; Vitalité = santé, massage, kiné, dentiste, nutrition ; Image = photo, vidéo, style. '
            .'Villes connues : '.implode(', ', array_slice($cities, 0, 40)).'.';
        $raw = AiProviders::reply('anthropic', (string) config('clientlyx_ai.model'), (string) config('clientlyx_ai.anthropic_key'), $system, [['role' => 'user', 'content' => $text]]);
        $json = json_decode((string) Str::of($raw)->match('/\{.*\}/s'), true);
        if (! is_array($json)) {
            throw new \RuntimeException('Réponse IA illisible.');
        }

        return [
            'univers' => in_array($json['univers'] ?? null, array_keys(FahberUniverses::ALL), true) ? $json['univers'] : null,
            'q' => is_string($json['q'] ?? null) ? Str::limit(trim($json['q']), 40, '') : null,
            'ville' => in_array($json['ville'] ?? null, $cities, true) ? $json['ville'] : null,
            'quand' => in_array($json['quand'] ?? null, ['now', 'evening', 'sat', 'sun'], true) ? $json['quand'] : null,
            'prix' => is_numeric($json['prix'] ?? null) && $json['prix'] > 0 ? (int) $json['prix'] : null,
            'type' => ($json['type'] ?? null) === 'coach' ? 'coach' : null,
        ];
    }

    private function message(array $f): string
    {
        $what = $f['q'] !== '' ? $f['q'] : ($f['univers'] ? FahberUniverses::label($f['univers']) : 'des pros');
        $parts = [$f['type'] === 'coach' ? "les coachs et indépendants pour « {$what} »" : "les pros pour « {$what} »"];
        if ($f['ville']) {
            $parts[] = 'à '.$f['ville'];
        }
        $parts[] = match ($f['quand']) {
            'now' => 'ouverts maintenant', 'evening' => 'ouverts le soir', 'sat' => 'ouverts le samedi', 'sun' => 'ouverts le dimanche', default => null,
        };
        if ($f['prix']) {
            $parts[] = 'à moins de '.number_format($f['prix'], 0, ',', ' ').' FCFA';
        }

        return 'Voici '.implode(', ', array_filter($parts)).'. Affinez avec les filtres ou posez une autre question.';
    }

    /** Conseils de secours (sans IA), un par univers. */
    private const TIPS = [
        'eclat' => 'Pour des cheveux et une peau en forme : hydratez-vous, protégez vos cheveux la nuit (foulard ou bonnet en satin), évitez les coiffures trop serrées et faites un soin régulier chez un pro. Pour les tresses, comptez 6 à 8 semaines maximum avant de les défaire.',
        'energie' => 'Pour progresser sans vous blesser : 3 séances de 30 à 45 minutes par semaine, un échauffement de 10 minutes, de l’eau avant et après, et un jour de repos entre deux séances intenses. Un coach vous aide à garder le bon rythme.',
        'vitalite' => 'Pour se sentir mieux au quotidien : dormez 7 à 8 heures, buvez régulièrement, bougez un peu chaque jour et accordez-vous un moment de détente (massage, respiration). Pour une douleur ou un symptôme, consultez un professionnel de santé.',
        'image' => 'Pour de belles photos : misez sur la lumière naturelle (matin ou fin d’après-midi), des tenues unies, un arrière-plan simple, et préparez 2 ou 3 poses à l’avance. Un photographe vous guide pour un résultat professionnel.',
    ];

    private function wantsAdvice(string $text): bool
    {
        $n = Str::ascii(mb_strtolower($text));

        return (bool) preg_match('/\b(conseil|astuce|comment|pourquoi|quel|quelle|quels|quelles|c est quoi|qu est-ce|que faire|est-ce que|faut-il|dois-je|aide moi|aidez moi|routine|programme)\b/', $n) || str_ends_with(trim($n), '?');
    }

    /** Conseil court : IA si activée (règles de prudence), sinon conseil de l'univers. */
    private function advice(string $text, ?string $univers): ?string
    {
        if ($this->aiAvailable()) {
            try {
                $system = 'Tu es Zuri, l’assistante de ConnectlyX (beauté, sport, santé douce, image) à Libreville. '
                    .'Donne un conseil pratique, bienveillant et court (3 phrases maximum, en français simple). '
                    .'Santé : jamais de diagnostic, de médicament ni de promesse de guérison ; pour un symptôme, conseille de consulter un professionnel. '
                    .'Ne cite aucune entreprise ni prix : la liste des pros est affichée à part. Termine sans question.';
                $reply = AiProviders::reply('anthropic', (string) config('clientlyx_ai.model'), (string) config('clientlyx_ai.anthropic_key'), $system, [['role' => 'user', 'content' => $text]]);

                return Str::limit(trim($reply), 600);
            } catch (\Throwable $e) {
                Log::info('ConnectlyX : conseil IA indisponible, conseil de secours', ['error' => $e->getMessage()]);
            }
        }

        return $univers !== null ? self::TIPS[$univers] : 'Dites-moi ce qui vous intéresse (beauté, sport, bien-être ou photo) et je vous donne un conseil, avec des pros près de chez vous.';
    }
}

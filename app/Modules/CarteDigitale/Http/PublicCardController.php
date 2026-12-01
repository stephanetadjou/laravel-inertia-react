<?php

namespace App\Modules\CarteDigitale\Http;

use App\Support\FahberUniverses;
use App\Http\Controllers\Controller;
use App\Modules\CarteDigitale\Models\DigitalCard;
use App\Modules\CarteDigitale\Services\DigitalCards;
use App\Services\PhoneNormalizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

/** Page publique d'une carte digitale (/c/{slug}), sans compte. */
class PublicCardController extends Controller
{
    public function show(Request $request, string $slug): Response
    {
        $card = $this->card($slug);
        $card->record($request->query('src') === 'qr' ? 'scan' : 'view');
        $organization = $card->organization;
        $booking = $card->booking_enabled && $organization->hasModule('rdv') && (bool) ($organization->bookingSettings()['enabled'] ?? false);
        // Entreprise en vitrine sur ConnectlyX : la carte renvoie vers la vitrine (présentation,
        // prix, RDV) et reprend ses textes quand la carte ne les précise pas.
        $vitrine = $organization->marketplace_listed ? rtrim((string) config('services.connectlyx.url'), '/').'/entreprise/?s='.urlencode($organization->slug) : null;
        $reserve = $organization->marketplace_listed ? rtrim((string) config('services.connectlyx.url'), '/').'/reserver/?s='.urlencode($organization->slug) : null;

        return Inertia::render('Cards/Public', [
            'card' => [
                'slug' => $card->slug,
                'url' => $card->publicUrl(),
                'name' => $card->name,
                'job_title' => $card->job_title,
                'company' => $card->company ?: $organization->name,
                'phone' => $card->phone_e164 ? '+'.$card->phone_e164 : null,
                'whatsapp' => $card->whatsapp_e164,
                'email' => $card->email,
                'website' => $card->website ?: $vitrine,
                'socials' => $card->socialLinks(),
                'address' => $card->address ?: $organization->stores()->orderBy('id')->value('city'),
                'bio' => $card->bio ?: ($organization->marketplace_slogan ?: Str::limit((string) $organization->marketplace_description, 220) ?: null),
                'color' => $card->color,
                'photo_url' => $card->photo_path ? url("/c/{$card->slug}/photo") : null,
                'booking_url' => $booking ? ($reserve ?? url("/rdv/{$organization->slug}")) : null,
            ],
            'branding' => DigitalCards::showsBranding($organization),
            // Pros du bien-être (univers Belya) : carte aux couleurs et au logo de Belya.
            'brand' => FahberUniverses::of($organization) !== null ? 'belya' : 'clientlyx',
            'belyaUrl' => rtrim((string) config('services.connectlyx.url'), '/'),
            'signupUrl' => url('/register?offre=carte'),
        ]);
    }

    public function vcard(string $slug): HttpResponse
    {
        $card = $this->card($slug);
        $card->record('vcard');

        return response($card->vcard(), 200, [
            'Content-Type' => 'text/vcard; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="'.$card->slug.'.vcf"',
        ]);
    }

    public function photo(string $slug)
    {
        return DigitalCardController::photo($this->card($slug));
    }

    /** Clic sur WhatsApp, Appeler ou Prendre RDV (envoyé en arrière-plan par la page). */
    public function click(Request $request, string $slug): JsonResponse
    {
        $data = $request->validate(['type' => ['required', Rule::in(['whatsapp', 'call', 'booking', 'social'])]]);
        $this->card($slug)->record($data['type']);

        return response()->json(['ok' => true]);
    }

    public function contact(Request $request, string $slug): RedirectResponse
    {
        $card = $this->card($slug);

        // Champ caché anti-robots : rempli = robot, on fait comme si tout allait bien.
        if (filled($request->input('site_web'))) {
            return back()->with('success', __('Merci, votre message a bien été envoyé.'));
        }

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'message' => ['nullable', 'string', 'max:1000'],
            'consent' => ['nullable', 'boolean'],
        ], [
            'name.required' => __('Indiquez votre nom.'),
            'phone.required' => __('Indiquez votre numéro WhatsApp.'),
        ]);

        $phone = PhoneNormalizer::normalize($data['phone'])
            ?? throw ValidationException::withMessages(['phone' => __('Numéro invalide : attendu :format.', ['format' => PhoneNormalizer::EXPECTED_FORMAT])]);

        DigitalCards::receiveContact($card, trim($data['name']), $phone, $data['message'] ?? null, (bool) ($data['consent'] ?? false));

        return back()->with('success', __('Merci ! :name vous recontacte très vite sur WhatsApp.', ['name' => $card->name]));
    }

    private function card(string $slug): DigitalCard
    {
        $card = DigitalCard::where('slug', $slug)->where('is_active', true)->with('organization')->first();
        abort_if($card === null || $card->organization === null || $card->organization->isSuspended(), 404);

        return $card;
    }
}

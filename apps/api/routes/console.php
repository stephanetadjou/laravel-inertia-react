<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

// Parcours client : les passages « À risque » et « Inactif » dépendent du
// temps écoulé, on recalcule donc toutes les fiches chaque nuit.
// Nécessite la tâche cron `php artisan schedule:run` chaque minute sur le serveur.
Schedule::command('crm:refresh-lifecycle')->dailyAt('02:30')->withoutOverlapping();

// Rapport quotidien au dirigeant : envoyé dès que l'heure choisie par chaque
// entreprise est passée (Paramètres › Rapports), une fois par jour.
// Expirations et fin de programme : elles arrivent avec le temps, sans aucun ticket.
Schedule::command('fidelite:recalculer')->dailyAt('02:45')->withoutOverlapping();
Schedule::command('crm:monthly-report')->monthlyOn(1, '07:00')->withoutOverlapping();
Schedule::command('crm:daily-report')->everyFifteenMinutes()->withoutOverlapping();
// Rappel du matin aux commerciaux : leurs relances de prospects du jour.
Schedule::command('crm:sales-morning')->dailyAt('07:30')->withoutOverlapping();
// Rappel WhatsApp de la veille, avec les boutons « Je confirme » / « Je décale ».
Schedule::command('crm:appointment-reminders')->dailyAt('17:00')->withoutOverlapping();
// Planning des abonnements : prolonge chaque nuit les séances dans l'agenda (horizon de 8 semaines).
Schedule::command('crm:subscription-planning')->dailyAt('03:00')->withoutOverlapping();
// Loueurs de véhicules : devis sans réponse (24 h / 72 h), rappel la veille, remerciement et avis.
Schedule::command('assistant:relances')->hourlyAt(10)->between('08:00', '20:00')->withoutOverlapping();
Schedule::command('location:relances')->hourlyAt(5)->between('08:00', '20:00')->withoutOverlapping();
// Tunnels de vente : séquence WhatsApp J0 / J+1 / J+3, arrêtée dès l'achat ou au STOP.
Schedule::command('tunnels:relances')->hourlyAt(20)->between('08:00', '20:00')->withoutOverlapping();

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Abonnement : rappels de fin d'essai (J-3, J-1, J0) et retour à l'offre gratuite à l'échéance.
Artisan::command('billing:daily', function () {
    $r = \App\Services\Billing::daily();
    $this->info("Rappels : {$r['reminded']} · fins : {$r['ended']}");
})->purpose('Rappels de fin d’essai et retour à l’offre gratuite');
Schedule::command('billing:daily')->dailyAt('08:00')->withoutOverlapping();

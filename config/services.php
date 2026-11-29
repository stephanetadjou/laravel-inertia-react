<?php

return [

    // Phase de test : sélecteur d'entreprise de démo par secteur dans la barre du haut (jamais en production).
    'demo_switcher' => env('DEMO_SWITCHER', false),

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    // ConnectlyX : annuaire public des entreprises (front Next.js, connectlyx).
    'connectlyx' => [
        'url' => env('CONNECTLYX_URL', 'https://connect.clientlyx.com'),
    ],

    // Site vitrine : retour après le formulaire de démo, et adresse qui reçoit les demandes.
    'menentia' => [
        'site_url' => env('CLIENTLYX_SITE_URL') ?: env('MENENTIA_SITE_URL', 'https://clientlyx.com'),
        'leads_email' => env('CLIENTLYX_LEADS_EMAIL') ?: env('MENENTIA_LEADS_EMAIL'),
        // Entreprise « maison » (slug) : les demandes du site y deviennent des fiches prospects.
        'house_org' => env('CLIENTLYX_HOUSE_ORG', 'mercure-solutions'),
        // Entreprise « maison » (slug) : les demandes du site y deviennent des fiches prospects.
        'house_org' => env('CLIENTLYX_HOUSE_ORG', 'mercure-solutions'),
        // Affiché aux entreprises suspendues.
        'support_email' => env('CLIENTLYX_SUPPORT_EMAIL') ?: env('MENENTIA_SUPPORT_EMAIL', 'contact@clientlyx.com'),
        // Lien « Besoin d'aide ? » (numéro WhatsApp du support, format international sans +) ; à défaut, l'email.
        'support_whatsapp' => env('CLIENTLYX_SUPPORT_WHATSAPP') ?: env('MENENTIA_SUPPORT_WHATSAPP'),
    ],

    // ClientlyX : coût par défaut d'un message marketing (FCFA), modifiable par entreprise dans /admin.
    'nentix' => [
        'marketing_message_cost' => (int) env('NENTIX_MARKETING_MESSAGE_COST', 50),
    ],

    // ConnectlyX : un seul numéro WhatsApp (celui d'un établissement de ClientlyX) sert
    // d'assistant IA à toutes les entreprises de la vitrine, cf. App\Services\FahberRelay.
    'fahber' => [
        'whatsapp_store_id' => env('FAHBER_WHATSAPP_STORE_ID'),
        'whatsapp_number' => env('FAHBER_WHATSAPP_NUMBER'),
        'manager_template' => env('FAHBER_MANAGER_TEMPLATE', 'fahber_alerte_gerant'),
        'template_language' => env('FAHBER_TEMPLATE_LANGUAGE', 'fr'),
        // Code de connexion (modèle d'authentification) et confirmation d'entreprise créée.
        'otp_template' => env('FAHBER_OTP_TEMPLATE', 'fahber_code'),
        'created_template' => env('FAHBER_CREATED_TEMPLATE', 'fahber_entreprise_cree'),
        'request_template' => env('FAHBER_REQUEST_TEMPLATE', 'fahber_annonce_publiee'),
        // false = compte créé ou retrouvé avec le seul numéro, sans code WhatsApp (en attendant le modèle approuvé).
        // Univers affichés sur ConnectlyX (App\Support\FahberUniverses), dans l'ordre.
        'universes' => env('FAHBER_UNIVERSES', 'beaute,bien_etre,fitness,sante_douce,maman_bebe,photo'),
        'otp_required' => (bool) env('FAHBER_OTP_REQUIRED', true),
        // Langue de chaque modèle chez Meta (par défaut template_language).
        'otp_language' => env('FAHBER_OTP_LANGUAGE'),
        'created_language' => env('FAHBER_CREATED_LANGUAGE'),
        'request_language' => env('FAHBER_REQUEST_LANGUAGE'),
        'manager_language' => env('FAHBER_MANAGER_LANGUAGE'),
    ],

    'meta_whatsapp' => [
        'token' => env('META_WHATSAPP_TOKEN'),
        'phone_number_id' => env('META_PHONE_NUMBER_ID'),
        'api_version' => env('META_WHATSAPP_API_VERSION', 'v21.0'),
        // cloud : vraie API Meta. log : simulation locale, aucun appel externe
        // (ignoré en production), cf. App\Services\WhatsAppClient.
        'driver' => env('WHATSAPP_DRIVER', 'cloud'),
        // Adresse publique (https) qui précède /webhooks/whatsapp/{clé} dans
        // l'URL de rappel affichée, quand l'app tourne derrière un tunnel en
        // local. Vide : APP_URL.
        'webhook_base_url' => env('WHATSAPP_WEBHOOK_BASE_URL'),
        // App Meta de ClientlyX, pour les numéros « gérés par ClientlyX » (le
        // client partage son compte WhatsApp avec le portefeuille ClientlyX) :
        // token permanent de l'utilisateur système ClientlyX, App Secret qui
        // signe le webhook unique /webhooks/whatsapp et son jeton de
        // vérification (à recopier dans l'app Meta).
        // Connexion en 5 minutes (inscription intégrée Meta, coexistence avec
        // l'application WhatsApp Business) : ID de l'app Meta ClientlyX et ID de
        // la configuration « Embedded Signup » (Facebook Login for Business).
        'embedded' => [
            'app_id' => env('CLIENTLYX_META_APP_ID'),
            'config_id' => env('CLIENTLYX_META_ES_CONFIG_ID'),
            'coexistence' => (bool) env('CLIENTLYX_META_ES_COEXISTENCE', true),
        ],
        'platform' => [
            'token' => env('CLIENTLYX_WHATSAPP_TOKEN') ?: env('MENENTIA_WHATSAPP_TOKEN'),
            'app_secret' => env('CLIENTLYX_WHATSAPP_APP_SECRET') ?: env('MENENTIA_WHATSAPP_APP_SECRET'),
            'verify_token' => env('CLIENTLYX_WHATSAPP_VERIFY_TOKEN') ?: env('MENENTIA_WHATSAPP_VERIFY_TOKEN'),
        ],
        // Envoi des campagnes : messages par lot (un job par lot) et pause
        // entre deux messages pour rester sous le débit autorisé par Meta.
        'batch_size' => (int) env('WHATSAPP_BATCH_SIZE', 50),
        'send_delay_ms' => (int) env('WHATSAPP_SEND_DELAY_MS', 100),
        // Coût estimé avant envoi, par message et par catégorie de modèle.
        // Valeurs indicatives (grille Meta « Rest of Africa », en USD) à
        // ajuster selon la grille Meta en vigueur et le pays des destinataires.
        'pricing' => [
            'currency' => env('WHATSAPP_PRICE_CURRENCY', 'USD'),
            'marketing' => (float) env('WHATSAPP_PRICE_MARKETING', 0.0225),
            'utility' => (float) env('WHATSAPP_PRICE_UTILITY', 0.004),
            'authentication' => (float) env('WHATSAPP_PRICE_AUTHENTICATION', 0.004),
        ],
    ],

];

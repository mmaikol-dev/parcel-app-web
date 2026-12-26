<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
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

    'meta_graph_version' => env('META_GRAPH_VERSION', 'v27.0'),

    'whatsapp_verification' => [
        'access_token' => env('WHATSAPP_VERIFICATION_ACCESS_TOKEN'),
        'phone_number_id' => env('WHATSAPP_VERIFICATION_PHONE_NUMBER_ID'),
        'template_name' => env('WHATSAPP_VERIFICATION_TEMPLATE_NAME', 'verification_code'),
        'template_language' => env('WHATSAPP_VERIFICATION_TEMPLATE_LANGUAGE', 'en_US'),
        'expire_minutes' => (int) env('WHATSAPP_VERIFICATION_EXPIRE_MINUTES', 10),
        'max_attempts' => (int) env('WHATSAPP_VERIFICATION_MAX_ATTEMPTS', 5),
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

];

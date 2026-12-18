<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default Payment Gateway Driver
    |--------------------------------------------------------------------------
    |
    | Supported drivers: "stripe", "khqr", "cod"
    |
    */
    'default' => env('PAYMENT_DEFAULT_GATEWAY', 'stripe'),

    /*
    |--------------------------------------------------------------------------
    | Test Mode / Sandbox
    |--------------------------------------------------------------------------
    |
    | Toggle sandbox / test mode simulation across gateways when live keys
    | are not yet provisioned.
    |
    */
    'test_mode' => env('PAYMENT_TEST_MODE', true),

    /*
    |--------------------------------------------------------------------------
    | Currency & Conversion
    |--------------------------------------------------------------------------
    */
    'currency' => env('CASHIER_CURRENCY', 'USD'),
    'khr_exchange_rate' => env('KHR_EXCHANGE_RATE', 4100),

    /*
    |--------------------------------------------------------------------------
    | Gateways Configuration
    |--------------------------------------------------------------------------
    */
    'gateways' => [
        'stripe' => [
            'driver' => 'stripe',
            'publishable_key' => env('STRIPE_KEY', 'pk_test_sample'),
            'secret_key' => env('STRIPE_SECRET', 'sk_test_sample'),
            'webhook_secret' => env('STRIPE_WEBHOOK_SECRET', ''),
            'statement_descriptor' => env('STRIPE_DESCRIPTOR', 'NOVASTORE'),
        ],

        'khqr' => [
            'driver' => 'khqr',
            'api_url' => env('BAKONG_API_URL', 'https://api-bakong.nbc.gov.kh/v1'),
            'developer_token' => env('BAKONG_DEVELOPER_TOKEN', ''),
            'merchant_id' => env('BAKONG_MERCHANT_ID', ''),
            'bakong_account' => env('BAKONG_ACCOUNT', 'novastore@aclb'),
            'merchant_name' => env('BAKONG_MERCHANT_NAME', 'NovaStore Cambodia'),
            'merchant_city' => env('BAKONG_MERCHANT_CITY', 'Phnom Penh'),
            'crc_validation' => env('BAKONG_CRC_VALIDATION', true),
        ],

        'cod' => [
            'driver' => 'cod',
            'allow_cod' => env('PAYMENT_ALLOW_COD', true),
        ],
    ],
];

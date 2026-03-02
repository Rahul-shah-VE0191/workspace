// environment.ts
export const environment = {
    production: true,
    // apiUrl: 'https://vhi-staging.vitrayatech.com/phoenix',
    // apiUrl:"https://insurerpocdev.vitrayatech.com/poc-enhancement",
     apiUrl: "https://test-dashboard.vitraya.com/adjudication-engine",
    //apiUrl: 'http://local-insurer2.vitrayatech.com',
    vapidPublicKey: 'BN6pnG4gng6o3CyLTu--hfKwpcEQykNFh-i-DLjgalZJVIYiK3-B2sxVHGm1BTQkF_KDiPocEsJquZTrD-vPGiQ', // Will be set later
    recaptcha: {
        siteKey: '6LcmRHYrAAAAALk9YXYN8B23BW5FI3f1K5YVdZk9',
    },
    CREATE_CLAIM_AVAILABLE: false
};

// environment.ts
export const environment = {
    production: true,
    // apiUrl: 'https://vhi-staging.vitrayatech.com/phoenix',
    // apiUrl:"https://insurerplllocdev.vitrayatech.com/poc-enhancement",
     apiUrl: "https://bajaj-insurer-uat.vitraya.com/adjudication",
    //apiUrl: 'https://bajaj-insurer-dev.vitraya.com/adjudication',

    firebase: {
        apiKey: "AIzaSyC7pduKjLa4HmAzzTMN8IQil5plaPFtAcg",
        authDomain: "hospital-portal-test.firebaseapp.com",
        projectId: "hospital-portal-test",
        storageBucket: "hospital-portal-test.appspot.com",
        messagingSenderId: "509415448926",
        appId: "1:509415448926:web:0ea8d46a1c9e323d296fcf",
        measurementId: "G-FEJXQWGXVG"
    },
    vapidPublicKey: 'BN6pnG4gng6o3CyLTu--hfKwpcEQykNFh-i-DLjgalZJVIYiK3-B2sxVHGm1BTQkF_KDiPocEsJquZTrD-vPGiQ', // Will be set later
    recaptcha: {
       // siteKey: '6Lcbc64rAAAAALjee72CxFG15C2m0_vdiYHL3b__',
    },
    CREATE_CLAIM_AVAILABLE: false
};
export const APP_CONSTANT = {
    USER_TOKEN_TEXT: 'jwtToken',
    REFRESH_TOKEN_TEXT: 'refreshToken',
    HOSPITAL_ID_TEXT: 'hospitalId',
    USER_EMAIL_TEXT: 'userLoginIn',
    USER_TYPE: 'userType',
    USER_ROLE: 'userRole',
    DEFAULT_PAGE_SIZE_ARRAY: [10, 20, 30, 40, 50, 100],
    DEFAULT_PAGE_SIZE: 30,
    DEFAULT_PAGE_NUMBER: 1,
    INSURER_TEXT: 'INSURER',
    HOSPITAL_TEXT: 'HOSPITAL',
    ANNOTATION_DEFAULT_COLOR_CODE: 'rgba(255, 255, 0, 0.4)',
    DEFAULT_CATEGORY_ORDER: [
        'Room Rent',
        'Room & Nursing Charges',
        'Doctor Fees',
        'Investigation Charges',
        'Medicines & Consumables'
    ],
    DEFAULT_BILL_WIDTH: 595,
    DEFAULT_BILL_HEIGHT: 842,
    DEFAULT_BILL_SOC_WIDTH: 595,
    DEFAULT_BILL_SOC_HEIGHT: 790,
    DEFAULT_FILE_UPLOAD_SIZE_MB: 5,
    DOCUMENT_MASTER_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.pdf'],
    MAX_AMOUNT: 10000000,
    USER_TYPE_LIST: [
        { name: 'INSURER', value: 1 },
        { name: 'VITRAYA', value: 2 }
    ],
    USER_ROLE_ADMIN: 'ADMIN',
    USER_ROLE_EDITOR: 'EDITOR',
    USER_ROLE_BUSINESS: 'BUSINESS_USER',
    IFRAME_USER: 'IFRAME_USER',
    DEFAULT_COR_ID: '1',
    TYPE_OF_HOSPITALIZATION_LIST:[{
                "label": "In-Patient Hospitalization",
                "value": "IPH"
            },
            {
                "label": "Out Patient",
                "value": "OPT"
            },
            {
                "label": "Day Care Treatement",
                "value": "DCT"
            },
            {
                "label": "Domiciliary",
                "value": "DOM"
            },
            {
                "label": "International",
                "value": "INT"
            },
            {
                "label": "At Home",
                "value": "ATH"
            }
 ]
}

APP_CONSTANT.DEFAULT_PAGE_SIZE = APP_CONSTANT.DEFAULT_PAGE_SIZE_ARRAY[0];

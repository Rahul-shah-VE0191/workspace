import React,{createContext,useReducer} from 'react';

export const CacheStateContext = createContext();
export const CacheDispatchContext = createContext(); // separate context for state and dispatch to avoid unnecessary rerender.

const initialState = {
  list: [], // list of claims - cached to avoid page load delay
  current: {}, // current claim - cached for view-claim navigation
  procedures: [], // list of procedures - cached for further access
  filterData: ['initial'],
  enableFilter: false,
  enableSearch: false,
  currentModule: '',
  dateFilter: '', // Date filter on list claims
  errorMenuList: [],
  claimsErrorData: {},
  adjudicationDetails: {},
  selectedErrorData: {},
  selectedErrorHeader: {},
  searchQuery: null,
  selectedDocumentName: '',
  iframeLoading: false,
  enableBatchFetch: false,
  batchFilter: {},
  showAnnotations: false,
  procedureQuestionOverride:[],
  refresh:false
};
const reducer = (state, action) => {
  switch (action.type) {
    case 'SET_CURRENT_HEADER':
      return {
        ...state,
        header: action.payload,
      };
    case 'SET_CURRENT':
      return {
        ...state,
        current: action.payload,
      };
    case 'SET_LIST':
      return {
        ...state,
        list: action.payload,
      };
    case 'SET_PROCEDURES':
      return {
        ...state,
        procedures: action.payload,
      };
    case 'SET_FILTER_DATA':
      return {
        ...state,
        filterData: action.payload,
      };

    case 'SET_ENABLE_FILTER':
      return {
        ...state,
        enableFilter: action.payload,
      };
    case 'SET_CURRENT_MODULE':
      return {
        ...state,
        currentModule: action.payload,
      };
    case 'SET_DATE_FILTER':
      return {
        ...state,
        dateFilter: action.payload,
      };
    /* Add error to keywords*/
    case 'SET_ERROR_MENU_LIST':
      return {
        ...state,
        errorMenuList: action.payload,
      };
    case 'SET_CLAIMS_ERROR_DATA':
      return {
        ...state,
        claimsErrorData: action.payload,
      };
    case 'SET_ADJUDICATION_DETAILS':
      return {
        ...state,
        adjudicationDetails: action.payload,
      };
    case 'SET_SELECTED_ERROR_DATA':
      return {
        ...state,
        selectedErrorData: action.payload,
      };
    case 'SET_SELECTED_ERROR_HEADER':
      return {
        ...state,
        selectedErrorHeader: action.payload,
      };
    case 'SET_ENABLE_SEARCH':
      return {
        ...state,
        enableSearch: action.payload,
      };

    case 'SET_SEARCH_QUERY': {
      return {
        ...state,
        searchQuery: action.payload,
      };
    }

    case 'SET_ENABLE_BATCH_FETCH': {
      return {
        ...state,
        enableBatchFetch: action.payload,
      };
    }

    case 'SET_BATCH_FILTER': {
      return {
        ...state,
        batchFilter: action.payload,
      };
    }

    case 'SET_SELECTED_DOCUMENT_NAME': {
      return {
        ...state,
        selectedDocumentName: action.payload,
      };
    }
    case 'SET_PROCEDURE_QUESTION_OVERRIDE':{
      return{
        ...state,
        procedureQuestionOverride:action.payload,
      }
    }
    case 'SET_REFRESH':{
      return{
        ...state,
        refresh:action.payload
      }
    }

    case 'SET_LOADING_TYPE': {
      return {
        ...state,
        iframeLoading: action.payload,
      };
    }
    case 'show_Annotation':{
      return {
        ...state,
       showAnnotations:action.payload,
      }
    }

    case 'CLEAR':
      return initialState;
    default:
      return state;
  }
};

export default function CacheProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <CacheStateContext.Provider value={state}>
      <CacheDispatchContext.Provider value={dispatch}>
        {children}
      </CacheDispatchContext.Provider>
    </CacheStateContext.Provider>
  );
}

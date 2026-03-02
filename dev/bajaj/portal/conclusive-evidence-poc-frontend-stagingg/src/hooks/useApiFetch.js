import React from "react";
import { AuthContext  } from '../context/auth-context'
import fetchWrapper from "../utils/fetch-wrapper";

// Since hooks can be called only within other hooks/components, 
// regular function 'fetchWrapper' cannot access auth context(by calling useContext hook). 
// Hence, this useApiFetch hook is used to add auth context to fetchWrapper calls. 
export default function useApiFetch () {
    const auth = React.useContext(AuthContext);

    return React.useCallback(
        (endpoint, config, headers) => fetchWrapper(auth, endpoint, config, headers),
        [auth]
    )
}
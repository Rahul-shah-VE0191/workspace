import React, { useState } from 'react';
import OverlayLoader from '../components/atoms/CustomComponents/OverlayLoader';
import CircularStatic from '../components/atoms/CustomComponents/CircularStatic';
//import LoaderWithMessage from "./claim/LoaderWithMessage";

export const AuthContext = React.createContext();

const authInitialState = {
    isAuthenticated: false,
    user: null,
    organization: null,
    token: null
};
const authReducer = (state, action) => {
    switch(action.type) {
        case 'LOGIN':
            if (typeof window !== 'undefined') {
                
                if (action.payload.user)
                    localStorage.setItem('user', JSON.stringify(action.payload.user))

                if (action.payload.token)
                    localStorage.setItem('token', JSON.stringify(action.payload.token));

                if (action.payload.organization)
                    localStorage.setItem('organization', JSON.stringify(action.payload.organization));

                if(action.payload.role)
                    localStorage.setItem('role', JSON.stringify(action.payload.role));
            }

            return {
                ...state,
                isAuthenticated: true,
                user: action.payload.user,
                token: action.payload.token,
                organization: action.payload.organization,
            }
        case 'LOGOUT':
            if (typeof window !== 'undefined') {
                localStorage.clear();
            }

            return authInitialState;
        default:
            return state;
    }
}

export const AuthProvider = ({children}) => {
    const [state, dispatch] = React.useReducer(authReducer, authInitialState);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        if (typeof window !== 'undefined') {
            const user = localStorage.getItem('user');
            const token = localStorage.getItem('token');
            const organization = localStorage.getItem('organization');

            if (user && token) {
                dispatch({
                    type: 'LOGIN',
                    payload: {
                        user: JSON.parse(user),
                        token: JSON.parse(token),
                        organization: organization && JSON.parse(organization)
                    }
                })
            }
        }
        
        setLoading(false);
    }, []);

    if (loading) { return (<div style={{display:'flex', justifyContent:'center',alignItems:'center', padding:'40px'}}>
    <h4>vNeuron Loading ..........</h4>
  </div>) }

    return (
        <AuthContext.Provider value={{ state, dispatch }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider;
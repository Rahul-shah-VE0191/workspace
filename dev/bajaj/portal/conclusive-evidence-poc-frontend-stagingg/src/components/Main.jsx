import React, { useEffect, useReducer, useState } from "react";
import {
  BrowserRouter,
  Route,
  Switch,
  Redirect,
  useRouteMatch,
} from "react-router-dom";

import { makeStyles } from "@material-ui/core/styles";

import { Alert, AlertTitle } from "@material-ui/lab";
import Container from "@material-ui/core/Container";

import CreateClaim from "./claim/CreateClaim";
import ListClaims from "./claim/ListClaim";
import ViewClaim from "./claim/ViewClaim";
import LoaderWithMessage from "./claim/Loader";
import Questions from "./claim/Questions.jsx";
import useLoader from "../hooks/useLoader";
import SignIn from "./SignIn";
import { AuthContext } from "../context/auth-context";
import Header from "./Header";
import Dashboard from "./Dashboard";
import PageNotFound from "./containers/PageNotFound";
import { useHistory, useLocation } from "react-router-dom";
import LeftPanelDrawer from "./atoms/CustomComponents/LeftPanelDrawer";
import EditProcedureSubGroup from "./procedures/procedureSubGroup/EditProcedureSubGroup";
import AddEditProcedureMapping from "./procedures/procedureMapping/AddEditProcedureMapping";
import AddEditRules from "./procedures/procedureMapping/AddEditRules";
import ListView from "./containers/ListView";
import AddEditView from "./containers/AddEditView";

import AddEditHospitals from "./containers/Hospitals/AddEditHospitals";
import AddEditDocumentType from "./containers/DocumentType/AddEditDocumentType";
import AddEditClinicalAttribute from "./containers/ClinicalAttribute/AddEditClinicalAttribute";
import AddEditClinicalUnit from "./containers/clinicalUnit/AddEditClinicalUnit";
import MessageDisplay from "./atoms/CustomComponents/MessageDisplay";
import UDDashboard from "./uploadsDownlownload/UDDashboard";

import {
  CacheDispatchContext,
  CacheStateContext,
} from "../context/cache-context";
import AddEditQuestions from "./procedures/procedureMapping/AddEditQuestions";

var Config = require("../config");

const useStyles = makeStyles((theme) => ({
  container: {
    paddingTop: theme.spacing(2),
    paddingBottom: theme.spacing(2),
  },
}));

export default function Main() {
  const classes = useStyles();
  return (
    <>
      <BrowserRouter basename={Config.baseName}>
        {/* <Header />*/}

        <LeftPanelDrawer>
          <Container className={classes.container} maxWidth={false}>
            <Pages />
          </Container>
        </LeftPanelDrawer>
      </BrowserRouter>
    </>
  );
}

// A wrapper for <Route> that redirects to the login
// screen if you're not yet authenticated.
function PrivateRoute({ error, children, ...rest }) {
  const auth = React.useContext(AuthContext);
  let match = useRouteMatch();
  //location.pathname.includes('failedauth')
  return (
    <Route
      {...rest}
      render={({ location }) =>
        error && error.code ? (
          <Redirect to="/claims" />
        ) : location.pathname.includes("iframeauthenticate") ||
          auth.state.user ? (
          children
        ) : (
          <Redirect
            to={{
              pathname: "/",
              state: { from: location },
            }}
          />
        )
      }
    />
  );
}

function Pages() {
  const history = useHistory();
  const location = useLocation();
  const auth = React.useContext(AuthContext);

  const [claimId, setClaimId] = useState("");
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const [loading, setLoading] = useState(true);
  const [org, setorg] = useState("");
  const [loader, setLoader] = useLoader();
  const [error, setError] = useState("");
  const { iframeLoading = false } = React.useContext(CacheStateContext);

  useEffect(() => {
    if (
      iframeLoading === true &&
      auth.state.isAuthenticated === true &&
      claimId.length > 0
    ) {
      window.parent.postMessage("completed", "*");
      history.push(`/claims/${claimId}?org=${org}`);
    } else if (iframeLoading === true && auth.state.isAuthenticated === false) {
      history.push({
        pathname: "/failedauth",
      });
    }
  }, [auth, claimId, iframeLoading]);

  useEffect(() => {
    cacheDispatch({ type: "SET_LOADING_TYPE", payload: false });
    const allowedOrigins = [
      "vitrayatech.com",
      "vitraya.com",
      "starhealth.in",
      "http://10.24.15.42",
      "http://10.24.15.42/",
      "http://127.0.0.1:5500",
      "http://localhost",
      "test-nbhiclaims.vitrayatech.com",
      "https://test-nbhiclaims.vitrayatech.com"
    ];
    window.addEventListener("message", (event) => {
      let url = event.origin.split(".");
      let prefix = !event.origin.includes("http://localhost")
        ? url[url.length - 2] + "." + url[url.length - 1]
        : "http://localhost";
      if (allowedOrigins.includes(prefix)) {
        if (event.data.length > 0) {
          const data = JSON.parse(event.data);
          if (data.access_token) {
            auth.dispatch({
              type: "LOGIN",
              payload: {
                user: data.user,
                token: data.access_token,
                organization: data.organization,
              },
            });
          }

          cacheDispatch({ type: "SET_LOADING_TYPE", payload: true });
          setorg(data.organization);
          setClaimId(data.claimId);
        }
      } else {
        if (iframeLoading === true) {
          history.push({
            pathname: "/failedauth",
          });
        }
      }
    });
  }, []);

  useEffect(() => {
    error.length > 0 && history.push("/pageNotFound");
  }, [error]);

  return (
    <>
      <LoaderWithMessage loader={loader} />

      <Switch>
        <PrivateRoute
          path="/:path(claims|procedures|procedureGroup|diagnoses|evidence|document|drugs|tissues|clinicals|rules|hospitals|docgroups|clinicalAttribute|clinicalUnit|procedureQuestions|annotation)"
          exact
          error={error}
        >
          <ListClaims setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/uploadsDownloads" exact>
          <UDDashboard />
        </PrivateRoute>
        <PrivateRoute path="/procedureQuestions/create" exact>
          <AddEditQuestions />
        </PrivateRoute>
        <PrivateRoute path="/procedureQuestions/edit" exact>
          <AddEditQuestions />
        </PrivateRoute>
        <PrivateRoute path="/claims/create" exact error={error}>
          <CreateClaim setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/claims/:claimId" exact error={error}>
          <ViewClaim setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/questions/:claimId" exact error={error}>
          <Questions setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute
          path="/:path(diagnoses|tissues|document|evidence|drugs|procedures|procedureGroup|rules|hospitals|docgroups|clinicalUnit|clinicalAttribute)/view/:code"
          exact
          error={error}
        >
          <ListView setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute
          path="/:path(diagnoses|tissues|document|evidence|drugs|procedureGroup)/create"
          exact
          error={error}
        >
          <AddEditView setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/:path(procedures)/create" exact error={error}>
          <EditProcedureSubGroup setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute
          path="/:path(diagnoses|tissues|document|evidence|drugs|procedureGroup)/:viewName(edit)/:code"
          exact
          error={error}
        >
          <AddEditView setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute
          path="/:path(procedures)/:viewName(edit)/:code"
          error={error}
        >
          <EditProcedureSubGroup setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/:path(rules)/create" exact error={error}>
          <AddEditProcedureMapping setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/:path(rules)/:viewName(edit)/:code" error={error}>
          <AddEditProcedureMapping setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute
          path="/:path(clinicalAttribute)/create"
          exact
          error={error}
        >
          <AddEditClinicalAttribute setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute
          path="/:path(clinicalAttribute)/:viewName(edit)/:code"
          error={error}
        >
          <AddEditClinicalAttribute setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/:path(clinicalUnit)/create" exact error={error}>
          <AddEditClinicalUnit setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute
          path="/:path(clinicalUnit)/:viewName(edit)/:code"
          error={error}
        >
          <AddEditClinicalUnit setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/:path(hospitals)/create" exact error={error}>
          <AddEditHospitals setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute
          path="/:path(hospitals)/:viewName(edit)/:code"
          error={error}
        >
          <AddEditHospitals setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/:path(docgroups)/create" exact error={error}>
          <AddEditDocumentType setLoader={setLoader} setError={setError} />
        </PrivateRoute>

        <PrivateRoute
          path="/:path(docgroups)/:viewName(edit)/:code"
          error={error}
        >
          <AddEditDocumentType setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/dashboard" error={error}>
          <Dashboard setLoader={setLoader} setError={setError} />
        </PrivateRoute>
        <PrivateRoute path="/iframeauthenticate" exact error={error}>
          <MessageDisplay
            setLoader={setLoader}
            setError={setError}
            message="Authenticating User ..."
          />
        </PrivateRoute>
        <PrivateRoute path="/failedauth" exact error={error}>
          <MessageDisplay
            setLoader={setLoader}
            setError={setError}
            message="Authentication Failed"
          />
        </PrivateRoute>

        <PrivateRoute path="/pageNotFound" exact>
          <PageNotFound />
        </PrivateRoute>
        <Route path="/">
          {location.search.includes("iframeauthenticate") ? (
            <MessageDisplay
              setLoader={setLoader}
              setError={setError}
              message="Authenticating User ..."
            />
          ) : auth.state.user &&
            !location.search.includes("iframeauthenticate") ? (
            <Redirect to="/claims" />
          ) : iframeLoading === true ? (
            <MessageDisplay
              setLoader={setLoader}
              setError={setError}
              message="Authentication Failed"
            />
          ) : (
            <SignIn />
          )}
        </Route>
        <Route component={PageNotFound} />
      </Switch>
    </>
  );
}

import React, { useEffect, Fragment, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import Style from "./style";

import Grid from "@material-ui/core/Grid";
import MenuIcon from "@material-ui/icons/Menu";
import Button from "@material-ui/core/Button";
import Typography from "@material-ui/core/Typography";
import AddCircleIcon from "@material-ui/icons/Add";
import Tooltip from "@mui/material/Tooltip";
import { AuthContext } from "../../context/auth-context";
import {
  CacheDispatchContext,
  CacheStateContext,
} from "../../context/cache-context";
import SelectInsurer from "../atoms/CustomComponents/SelectInsurer";
import TableList from "../atoms/TableList";
import FormCreateButton from "../atoms/FormComponents/FormCreateButton";
import FormButton from "../atoms/FormComponents/FormButton";
import useApiFetch from "../../hooks/useApiFetch";
import OverlayLoader from "../atoms/CustomComponents/OverlayLoader";
import FormDialog from "../atoms/FormComponents/FormDialog";
import FormMenu from "../atoms/FormComponents/FormMenu";
import Moment from "moment";
import config from "../../config";

export default function ListClaims({ setLoader, setError }) {
  const classes = Style();

  const history = useHistory();
  const { state = {} } = useLocation();
  const auth = React.useContext(AuthContext);
  const cacheState = React.useContext(CacheStateContext);
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const [demoUser, setDemoUser] = React.useState(false);
  const [rerunList, setRerunList] = React.useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = React.useState(false);
  const [batchName, setBatchName] = React.useState("");
  const [showAnnotationReport, setShowAnnotationReport] = React.useState(false);
  const [showEditDelete, setShowEditDelete] = React.useState(false);
  const [selectInsurer, setSelectInsurer] = useState(auth.state.organization);
  const toolipData =
    rerunList.length < 5
      ? "Slect Minimum 5 claims to create batch for run verifications"
      : null;
  const apiFetch = useApiFetch();
  //const{selectInsurer= auth.state.organization}=React.useContext(CacheStateContext)
  const [selectedHeader, setSelectedHeader] = React.useState(
    (cacheState.header && cacheState.header.selectedHeader) ||
      (state !== undefined && state && state.name) ||
      "insurerPanel_0"
  );
  const headerObject = cacheState.header ||
    (state !== undefined && state && state.headerText) || {
      avatarText: "CR",
      title: "Claims to Review",
      url: "/claims",
      id: "claims",
      initial: true,
    };
  const [selectedHeaderText, setSelectedHeaderText] =
    React.useState(headerObject);

  const permissions = [
    "create_claim",
    "current_masters",
    "insurer_header",
    "insurer",
  ];
  const handleSelectInsurer = (option) => {
    switch (option) {
      case "Niva Bupa":
        setSelectInsurer("maxbupa");
        break;
      case "Star Health":
        setSelectInsurer("starhealth");
        break;
      case "ML":
        setSelectInsurer("ML");
        break;
      case "Bajaj":
        setSelectInsurer("bajaj");
        break;
      default:
        setSelectInsurer("vitraya");
    }
  };

  useEffect(() => {
    const questionUsers = ["oorjaa", "gopi", "rohini", "deeksha"];
    const userType = auth.state.organization
      //const userName = auth.state.user
      .toLowerCase()
      .includes("vitrayademo");
    setDemoUser(userType);
    apiFetch("/annotation/getUsers")
      .then((data) => {
        data.map((item) => {
          if (auth.state.user === item) {
            handleShowAnnotation();
          }
          questionUsers.map((userName) => {
            if (auth.state.user === userName) {
              setShowEditDelete(true);
            }
          });
        });
      })
      .catch((error) => console.error(error));
  }, []);

  useEffect(() => {
    if (
      !cacheState ||
      !cacheState.header ||
      Object.keys(cacheState.header).length <= 0
    ) {
      const headerData = (state !== undefined && state && state.headerText) || {
        avatarText: "CR",
        title: "Claims to Review",
        url: "/claims",
        id: "claims",
        initial: true,
      };
      cacheDispatch({
        type: "SET_CURRENT_HEADER",
        payload: headerData,
      });
    } else if (cacheState.header.id === "uploadsDownloads") {
      setSelectedHeaderText({
        avatarText: "CR",
        title: "Claims to Review",
        url: "/claims",
        id: "claims",
        initial: true,
      });
      cacheDispatch({
        type: "SET_CURRENT_HEADER",
        payload: {
          avatarText: "CR",
          title: "Claims to Review",
          url: "/claims",
          id: "claims",
          initial: true,
        },
      });
    } else {
      setSelectedHeaderText(cacheState.header);
    }
  }, [cacheState.header]);
  const handleShowAnnotation = () => {
    setShowAnnotationReport(true);
    cacheDispatch({
      type: "show_Annotation",
      payload: true,
    });
  };

  const handleSelectedHeader = (name, headerText) => {
    cacheDispatch({
      type: "SET_CURRENT_HEADER",
      payload: { ...headerText, ...{ selectedHeader: name } },
    });
    setSelectedHeader(name);
    setSelectedHeaderText(headerText);
  };

  const handleCreateClick = () => {
    history.push(`${selectedHeaderText.url}/create`);
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  const handleRerunClick = () => {
    setOpenDialog(true);
  };

  const handleCreateBatch = () => {
    const data = {
      claims: rerunList,
      batchName,
      downloadedClaimFlag: "false",
      organization: selectInsurer,
    };

    setLoading(true);
    apiFetch(`/claim/batch/create`, JSON.stringify(data))
      .then((data) => {
        setLoading(false);
        cacheDispatch({ type: "SET_SEARCH_QUERY", payload: null });
        history.push({
          pathname: "/uploadsDownloads",
          state: {
            headerText: {
              avatarText: "UD",
              title: "Uploads and Downloads",
              url: "/up",
              id: "uploadsDownloads",
              displayText: "Uploads and Downloads",
            },
          },
        });
      })
      .catch((error) => {
        alert(error);
        setLoading(false);
      });
  };
  const handleAnnotateReportClick = () => {
    const endpoint = "/annotation/generateReport";
    const token = auth.state.token;
    //const reportData =JSON.stringify({nameList:batchNameList})

    fetch(`${config.serverUrl}${endpoint}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Disposition": "attachment; filename=download_file.xlsx",
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    })
      .then((response) => {
        if (response.ok) {
          return response.blob();
        }
      })
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute(
          "download",
          `Annotate_data_${Moment(new Date()).format("DD-MM-YYYY")}.xlsx`
        );
        document.body.appendChild(link);
        link.click();
      })
      .catch((error) => alert("Failed to download"));
    // apiFetch('/annotation/generateReport')
    // .then((response) => {
    //   if (response) {
    //     return response.blob();
    //   } else {
    //     console.error('Failed to download');
    //     return Promise.reject(response.detail);
    //   }
    // })
    // .then((blob) => {
    //   const url = window.URL.createObjectURL(blob);
    //   const link = document.createElement('a');
    //   link.href = url;
    //   link.setAttribute(
    //     'download',
    //     `Annotate_data_${moment(new Date()).format('DD-MM-YYYY')}.csv`
    //   );
    //   document.body.appendChild(link);
    //   link.click();
    // })
    // .catch((error) => console.log('Failed to download'));
  };

  return (
    <>
      <Grid container direction="row" justify="center" spacing={2}>
        <Grid
          item
          lg={auth.state.organization === "vitraya" ? 12 : 11}
          md={auth.state.organization === "vitraya" ? 12 : 11}
          sm={auth.state.organization === "vitraya" ? 12 : 11}
          xs={12}
          container
          direction="column"
        >
          {permissions.includes("insurer") && (
            <Grid
              item
              container
              style={
                selectedHeaderText.id === "claims" ||
                selectedHeaderText.id === "procedureQuestions"
                  ? { display: "flex", justifyContent: "space-between" }
                  : { alignItems: "flex-start", justifyContent: "flex-end" }
              }
              direction="row"
              spacing={2}
            >
              {auth.state.organization === "vitraya" &&
                (selectedHeaderText.id === "claims" ||
                  selectedHeaderText.id === "procedureQuestions") && (
                  <SelectInsurer handleSelectInsurer={handleSelectInsurer} />
                )}
              <Grid
                style={{ display: "flex", justifyContent: "space-between" }}
              >
                {auth.state.organization === "vitraya" &&
                  selectedHeaderText.id === "claims" &&
                  showAnnotationReport === true && (
                    <Grid item style={{ marginTop: 20, marginRight: 20 }}>
                      <FormButton
                        buttonText="Annotation Report"
                        type="submit"
                        color="primary"
                        disabled={false}
                        handleButtonClick={handleAnnotateReportClick}
                      />
                    </Grid>
                  )}
                {(auth.state.organization === "vitraya" ||
                  auth.state.organization === "vitraya") &&
                  selectedHeaderText.id === "claims" && (
                    <Tooltip title={toolipData}>
                      <Grid item style={{ marginTop: 20, marginRight: 20 }}>
                        <FormButton
                          buttonText="Run Verification"
                          type="submit"
                          color="default"
                          disabled={rerunList && rerunList.length < 5}
                          handleButtonClick={handleRerunClick}
                        />
                      </Grid>
                    </Tooltip>
                  )}
                <Grid item>
                  {auth.state.organization === "vitraya" ||
                  auth.state.organization === "starhealth" ||
                  auth.state.organization === "maxbupa" ||
                  auth.state.organization === "bajaj" ||
                  demoUser === true ? (
                    selectedHeaderText.id === "claims" ? (
                      <Button
                        color="primary"
                        variant="contained"
                        className={classes.link}
                        onClick={() => history.push("/claims/create")}
                        startIcon={<AddCircleIcon />}
                        style={{ marginTop: 20 }}
                      >
                        Create Claim
                      </Button>
                    ) : selectedHeaderText.id !== "annotation" &&
                      selectedHeaderText.id !== "procedureQuestions" ? (
                      <FormCreateButton
                        buttonText={`Create ${
                          (headerObject && headerObject.displayText) || "Claim"
                        }`}
                        handleButtonClick={handleCreateClick}
                      />
                    ) : (
                      selectedHeaderText.id === "procedureQuestions" &&
                      showEditDelete === true && (
                        <FormCreateButton
                          buttonText={`Create ${
                            (headerObject && headerObject.displayText) ||
                            "Claim"
                          }`}
                          handleButtonClick={handleCreateClick}
                        />
                      )
                    )
                  ) : null}
                </Grid>
              </Grid>
            </Grid>
          )}
          <Grid item>
            <TableList
              selectedId={headerObject.id || (state && state.selectedId)}
              selectedHeaderText={selectedHeaderText}
              setRerunList={setRerunList}
              selectInsurerClaims={selectInsurer}
              showEditDelete={showEditDelete}
            />
          </Grid>
        </Grid>
      </Grid>
      {loading === true && <OverlayLoader openLoader={loading} />}

      <FormDialog
        openDialog={openDialog}
        setOpenDialog={setOpenDialog}
        userInput={true}
        textFieldValue={batchName}
        setTextFieldValue={setBatchName}
        buttonText={["Cancel", "Create Batch"]}
        headerText={"Enter the batch name"}
        handleClick={handleDialogClose}
        handleButtonClick={handleCreateBatch}
      />
    </>
  );
}

export function NavigateToListClaims() {
  const history = useHistory();
  return (
    <React.Fragment>
      <Button
        variant="contained"
        color="default"
        disableElevation
        onClick={() => {
          history.push("/claims");
        }}
      >
        Back
      </Button>
    </React.Fragment>
  );
}

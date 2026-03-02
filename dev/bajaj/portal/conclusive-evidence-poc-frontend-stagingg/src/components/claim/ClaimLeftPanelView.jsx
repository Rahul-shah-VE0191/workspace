import React, { useState, useEffect, Fragment } from "react";
import { useParams } from "react-router-dom";
import AccordionPanel from "../atoms/FormComponents/AccordionPanel";
import { useHistory } from "react-router-dom";

import {
  CacheDispatchContext,
  CacheStateContext,
} from "../../context/cache-context";
import { AuthContext } from "../../context/auth-context";
import { checkURl, getClaimID, getFileName } from "../../utils/helper";
import Style from "./style";
import useApiFetch from "../../hooks/useApiFetch";
import FormDialog from "../atoms/FormComponents/FormDialog";
import { green, red } from "@material-ui/core/colors";
import { Button, Paper, Typography, Grid } from "@material-ui/core";
import FloaterButton from "../atoms/CustomComponents/FloatingButton";
import AddAnotate from "../annotations/AddAnotate";
import FormAutocomplete from "../atoms/FormComponents/FormAutocomplete";
import FormMenu from "../atoms/FormComponents/FormMenu";
import FormButton from "../atoms/FormComponents/FormButton";
import { CloseOutlined } from "@material-ui/icons";
import { ImageLoader } from "./Loader";
import { Card } from "@mui/material";
import ViewAnntate from "../annotations/ViewAnntate";

function ClaimLeftPanelView(props) {
  const {
    claim,
    setInference,
    documentUrl,
    setDocumentUrl,
    setIsPdfOrImageView,
    isDocumentDeleted,
    documentUrlType,
    buildAnnotationData,
    setIncreaseSize,
    showAnnotation,
    setStopHighlight,
  } = props;
  const { claimId } = useParams();
  const customStyle = Style();
  const apiFetch = useApiFetch();
  const auth = React.useContext(AuthContext);
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const { iframeLoading = false, showAnnotations = false } =
    React.useContext(CacheStateContext);
  const { selectedDocumentName = {} } = React.useContext(CacheStateContext);
  const [viewAnnotationData, setViewAnnotationData] = useState([]);
  const [ruleView, setRuleView] = useState(false);
  const [selectedProcedureCode, setSelectedProcedureCode] = useState("");
  const [entitiesDetails, setEntitiesDetails] = useState([]);
  const [procedureDetails, setProcedureDetails] = React.useState([]);
  const [ruleIdExists, setRuleIdExists] = React.useState(null);
  const [ruleInfo, setRuleInfo] = useState({});
  const [ruleDialog, setRuleDialog] = useState(false);
  const [top, setTop] = useState(230);
  const [openAnnotaion, setOpenAnnotaion] = useState(false);
  const [viewAnnotation, setViewAnnotation] = useState(false);
  const [openChangePDF, setOpenChangePDF] = useState(false);
  const [pdfName, setPDFName] = useState("PDF-1");
  const pdfLink = [];

  useEffect(() => {
    const pcodes =
      claim &&
      claim.procedureCodes &&
      claim.procedureCodes !== null &&
      claim.procedureCodes.length > 0
        ? claim.procedureCodes
        : [];
    const procData = [];

    apiFetch(`/procedures/search`, { procedureCodes: pcodes }, "JSON")
      .then((data) => {
        data.map((pcodeData, index) => {
          let caseType = "";
          if (claim && claim.caseType && claim.caseType === "PRE_AUTH") {
            caseType = "Preauth";
          }
          if (claim && claim.caseType && claim.caseType === "SETTLEMENT") {
            caseType = "Settlement";
          }
          const color =
            claim &&
            claim.adjudicationResult &&
            claim.adjudicationResult === "ACCEPTED"
              ? green[800]
              : red[800];
          const text =
            auth && auth.state && auth.state.organization === "vitraya"
              ? `${pcodeData.procedure_code} - ${pcodeData.name}`
              : `${pcodeData.name} (${caseType})`;
          const nameText =
            auth && auth.state && auth.state.organization === "vitraya"
              ? `${pcodeData.procedure_code}`
              : `${pcodeData.name}`;
          procData.push({
            id: `${pcodeData.procedure_code}`,
            name: nameText,
            displayText: `${text}`,
            color: color,
          });
        });

        const header =
          procData && procData[0] && procData[0]["displayText"]
            ? `${procData[0]["displayText"]}`
            : "";
        const selectedProc =
          procData && procData[0] && procData[0]["name"]
            ? procData[0]["id"]
            : "";
        const accData = [
          {
            id: "procedureCode_1",
            accordionHeader: header,
            accordionData: procData,
          },
        ];

        setSelectedProcedureCode(selectedProc);
        setProcedureDetails(accData);
      })
      .catch((e) => {
        console.log(e);
      });
    claim.annotation_id !== null &&
      apiFetch(`/annotation/${claim.annotation_id}`)
        .then((data) => {
          setViewAnnotationData(data);
        })
        .catch((error) => console.log(error));
  }, [claim]);

  useEffect(() => {
    openAnnotaion === true && setIncreaseSize(true);
    openAnnotaion === false && setIncreaseSize(false);
  }, [openAnnotaion]);
  useEffect(() => {
    viewAnnotation === true && setIncreaseSize(true);
    viewAnnotation === false && setIncreaseSize(false);
  }, [viewAnnotation]);
  useEffect(() => {
    if (selectedProcedureCode && selectedProcedureCode.length <= 0) return;
    const ruleKeyList = [
      "procedureRule",
      "diagnosisRule",
      "documentRule",
      "clinicalTermsRule",
      "pre_existing_diseases",
    ];
    let nonEmptyRuleList = ["claimDetails"];
    ruleKeyList.map((key) => {
      if (
        claim &&
        claim.adjudicationDetails[selectedProcedureCode] &&
        claim.adjudicationDetails[selectedProcedureCode][key] &&
        Object.keys(claim.adjudicationDetails[selectedProcedureCode][key])
          .length > 0
      ) {
        nonEmptyRuleList.push(key);
      }
    });

    const allEntityData = [
      {
        id: "procedureRule",
        index: 0,
        accordionHeader: "Procedure",
        accordionData: [],
        notFound: "Procedure not found",
      },
      {
        id: "diagnosisRule",
        index: 1,
        accordionHeader: "Diagnosis",
        accordionData: [],
        notFound: "Diagnosis not found",
      },
      {
        id: "documentRule",
        index: 2,
        accordionHeader: "Documents",
        accordionData: [],
        notFound: "Document not found",
      },
      {
        id: "clinicalTermsRule",
        index: 3,
        accordionHeader: "Evidence",
        accordionData: [],
        notFound: "Evidence not found",
      },
      {
        id: "claimDetails",
        index: 4,
        accordionHeader: "Claim Details",
        accordionData: "CLAIMDETAIL",
      },
      {
        id: "pre_existing_diseases",
        index: 5,
        accordionHeader: "Pre Existing Diseases",
        accordionData: [],
      },
    ];

    let entityData = allEntityData.filter((data) =>
      nonEmptyRuleList.includes(data.id)
    );
    const adjDetailsExists =
      claim &&
      claim.adjudicationDetails &&
      claim.adjudicationDetails[selectedProcedureCode];
    const ruleId =
      adjDetailsExists &&
      claim.adjudicationDetails[selectedProcedureCode]["ruleId"]
        ? claim.adjudicationDetails[selectedProcedureCode]["ruleId"]
        : null;
    setRuleIdExists(ruleId);

    const entityList = [
      {
        id: "procedures",
        listId: "procedureRule",
        notFoundText: "Procedure not found",
      },
      {
        id: "diagnoses",
        listId: "diagnosisRule",
        notFoundText: "Diagnoses not found",
      },
      {
        id: "document",
        listId: "documentRule",
        notFoundText: "Document not found",
      },
      {
        id: "pre_existing_diseases",
        listId: "pre_existing_diseases",
        notFoundText: "Pre Existing Diseases not found",
      },
    ];
    const clinicalTermsList = [
      "evidence",
      "drug",
      "tissue",
      "clinicalAttribute",
    ];
    entityList.map((entity, index) => {
      if (
        adjDetailsExists &&
        nonEmptyRuleList.includes(entity.listId) &&
        claim.adjudicationDetails[selectedProcedureCode][entity["id"]] &&
        claim.adjudicationDetails[selectedProcedureCode][entity["id"]].length >
          0
      ) {
        const finalList = claim.adjudicationDetails[selectedProcedureCode][
          entity["id"]
        ].filter((data) => data && data.found == true);
        if (finalList.length > 0) {
          if (
            claim.adjudicationDetails[selectedProcedureCode][entity["listId"]]
              .adjudicationResult == false
          ) {
            let newList = entityData.map((data) =>
              data.id == entity.listId
                ? { ...data, ...{ accordionData: finalList, color: red[800] } }
                : data
            );
            entityData = newList;
          } else {
            let newList = entityData.map((data) =>
              data.id == entity.listId
                ? {
                    ...data,
                    ...{ accordionData: finalList, color: green[800] },
                  }
                : data
            );
            entityData = newList;
          }
        } else {
          let notFoundText = { name: entity["notFoundText"] };
          let newList = entityData.map((data) =>
            data.id == entity.listId
              ? {
                  ...data,
                  ...{ accordionData: [notFoundText], color: red[800] },
                }
              : data
          );
          entityData = newList;
        }
      } else {
        if (nonEmptyRuleList.includes(entity.listId)) {
          const notFoundText = { name: entity["notFoundText"] };
          let newList = entityData.map((data) =>
            data.id == entity.listId
              ? {
                  ...data,
                  ...{ accordionData: [notFoundText], color: red[800] },
                }
              : data
          );
          entityData = newList;
        }
      }
    });
    let clinicalDataExists = false;
    let dataNotFound = false;
    let clinicalDataList = [];
    clinicalTermsList.map((entity, index) => {
      if (
        adjDetailsExists &&
        nonEmptyRuleList.includes("clinicalTermsRule") &&
        claim.adjudicationDetails[selectedProcedureCode][entity]
      ) {
        const finalList = claim.adjudicationDetails[selectedProcedureCode][
          entity
        ].filter((data) => data && data.found === true);
        dataNotFound = claim.adjudicationDetails[selectedProcedureCode][
          entity
        ].some(
          (data) =>
            "conditionResult" in data &&
            data.found === true &&
            data.conditionResult === false 
            && claim.adjudicationResult === 'REJECTED'
        );
        if (finalList.length > 0) {
          clinicalDataExists = true;
          clinicalDataList = [...clinicalDataList, ...finalList];
        }
      }
      if (clinicalDataList.length > 0) {
        let newList = entityData.map((data) =>
          data.id == "clinicalTermsRule"
            ? {
                ...data,
                ...{
                  accordionData: clinicalDataList,
                  color: `${dataNotFound === true ? red[800] : green[800]}`,
                },
              }
            : data
        );
        entityData = newList;
      } else {
        let newList = entityData.map((data) =>
          data.id === "clinicalTermsRule"
            ? {
                ...data,
                ...{
                  accordionData: [{ name: "Evidence not found" }],
                  color: red[800],
                },
              }
            : data
        );
        entityData = newList;
      }
    });
    setEntitiesDetails(entityData);
  }, [selectedProcedureCode]);
  useEffect(() => {
    if (ruleInfo && ruleInfo.ruleId) {
      setRuleDialog(true);
    }
  }, [ruleInfo]);

  useEffect(() => {
    if (ruleView && ruleView === "ALLRULE") {
      setRuleDialog(true);
      const ruleData = {
        claimData: [claim.adjudicationDetails[selectedProcedureCode]],
      };
      setRuleInfo(ruleData);
    }
  }, [ruleView]);
  const handleCloseDialog = () => {
    setRuleDialog(false);
  };

  const handleItemClick = (item, name) => {
    if (documentUrlType === true || isDocumentDeleted === true) {
      setIsPdfOrImageView("image");
      setInference(item);
    } else {
      if ("documentUrl" in item && claim && claim.id) {
        const id = getClaimID(claim.id);
        const fileName = getFileName(item.documentUrl, id);
        if (
          !selectedDocumentName ||
          !selectedDocumentName.includes(String(fileName))
        ) {
          if (fileName) {
            claim &&
              claim.documents &&
              claim.documents.map((doc) => {
                if (
                  doc &&
                  "original_document_url" in doc &&
                  fileName &&
                  doc["original_document_url"].includes(fileName)
                ) {
                  setDocumentUrl(doc["original_document_url"]);
                }
              });
          } else if (item && "referenceToDocument" in item) {
            if (
              claim &&
              claim.documents &&
              claim.documents[item["referenceToDocument"]] &&
              "original_document_url" in
                claim.documents[item["referenceToDocument"]]
            ) {
              const docUrl =
                claim.documents[item["referenceToDocument"]]
                  .original_document_url;
              setDocumentUrl(docUrl);
            }
          }
        }
      }
      setIsPdfOrImageView("pdf");
      buildAnnotationData(claim, item);
    }
  };
  const SwitchPDF = () => {
    claim &&
      claim.documents &&
      claim.documents.map((doc, i) => {
        pdfLink.push({
          url: doc.original_document_url,
          displayText: `PDF-${i + 1}`,
          id: i + 1,
        });
      });
    sessionStorage.setItem("totalPDF", pdfLink.length);
    return (
      <Grid
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "space-between",
        }}
      >
        <p>
          Current PDF is <b>{pdfName}</b>
        </p>
        <FormButton
          varient="outlined"
          //color='default'
          buttonText={"Change PDF"}
          handleButtonClick={() => setOpenChangePDF(true)}
          size="small"
        />
      </Grid>
    );
  };
  const handleRuleIconClick = (ruleId, id, protocol) => {
    const ruleData = {
      ruleId: ruleId,
      fieldName: id,
      ruleData: protocol,
      claimData: [claim.adjudicationDetails[selectedProcedureCode]],
    };
    setRuleInfo(ruleData);
  };

  const handleChangeDocument = (value) => {
    sessionStorage.setItem("documentName", value.id);
    value.url !== documentUrl && setDocumentUrl(value.url);
    setPDFName(value.displayText);
    setOpenChangePDF(false);
  };

  const handlePanelHeaderChange = () => {};

  return (
    <>
      {claim.procedureCodes.length === 1 && (
        <Fragment>
          <Paper
            elevation={0}
            variant="outlined"
            square
            style={{ padding: 2, borderBottom: 0 }}
          >
            <Grid
              item
              container
              direction="row"
              justify="space-between"
              style={{ padding: 5 }}
            >
              <Grid
                item
                xs={8}
                style={{
                  overflowWrap: "break-word",
                  wordBreak: "break-word",
                  whiteSpace: "pre-wrap",
                }}
              >
                <Typography
                  variant="subtitle2"
                  color="primary"
                  style={{
                    maxWidth: "30ch",
                    fontWeight: 500,
                  }}
                  gutterBottom
                >
                  Case No.{claim.referenceClaimId}
                </Typography>
              </Grid>
              {iframeLoading === false && (
                <Grid item>
                  <NavigateToListClaims
                    url={
                      props.getBatchId !== null &&
                      props.getAdjType !== null &&
                      props.getBatchName !== null
                        ? `/claims?batchId=${props.getbatchId}&adjType=${props.getAdjType}&org=${props.getorg}&batchName=${props.getBatchName}`
                        : null
                    }
                  />
                </Grid>
              )}
            </Grid>
            {viewAnnotation === false && (
              <Grid item style={{ padding: 5 }}>
                <AdjudicationDetail
                  result={claim.adjudicationResult}
                  claim={claim}
                />
              </Grid>
            )}

            {openAnnotaion === false && viewAnnotation === false && (
              <AccordionPanel
                handlePanelChange={handlePanelHeaderChange}
                accordionId={"procedurePanel"}
                accordionDetails={procedureDetails}
                iconDisplay={"RULE"}
                defaultPanelId=""
                setRuleView={setRuleView}
                claim={claim}
              />
            )}
          </Paper>

          {openAnnotaion === false && viewAnnotation === false ? (
            <Paper
              elevation={0}
              id={"leftPanelContainer"}
              variant="outlined"
              square
              className={customStyle.scrollBar}
              style={{
                padding: 2,
                flex: 1,
                height: `${Math.floor(window.innerHeight - top)}px`,
                maxHeight: `${Math.floor(window.innerHeight - top)}px`,
                maxWidth: "100%",
                overflow: "auto",
              }}
            >
              <AccordionPanel
                handlePanelChange={handlePanelHeaderChange}
                accordionId={"entityPanel"}
                accordionDetails={entitiesDetails}
                defaultPanelId=""
                iconDisplay={true}
                handleItemClick={handleItemClick}
                handleIconOneClick={handleRuleIconClick}
                ruleIdExists={ruleIdExists}
                claim={claim}
                documentUrl={documentUrl}
                documentUrlType={documentUrlType}
                setDocumentUrl={setDocumentUrl}
                setIsPdfOrImageView={setIsPdfOrImageView}
                setStopHighlight={setStopHighlight}
              />
              {auth.state.organization === "vitraya" &&
                claim.annotated !== true &&
                (showAnnotation === "true" || showAnnotations === true) && (
                  <FloaterButton
                    text={"Add Annotation"}
                    setOpenAnnotaion={setOpenAnnotaion}
                  />
                )}
              {auth.state.organization === "vitraya" &&
                claim.annotation_id !== null &&
                (showAnnotation === "true" || showAnnotation === true) && (
                  <FloaterButton
                    text={"View Annotation"}
                    setOpenAnnotaion={setViewAnnotation}
                  />
                )}
            </Paper>
          ) : openAnnotaion === true && viewAnnotation === false ? (
            <Paper
              style={{
                padding: 5,
                flex: 1,
                height: `${Math.floor(window.innerHeight - 220)}px`,
                maxHeight: `${Math.floor(window.innerHeight - 200)}px`,
                maxWidth: "100%",
                overflow: "auto",
              }}
            >
              <SwitchPDF />

              <AddAnotate
                setOpenAnnotaion={setOpenAnnotaion}
                claimInfo={claim.adjudicationDetails[selectedProcedureCode]}
                claim={claim}
                procedureCode={selectedProcedureCode}
                setRuleView={setRuleView}
              />
            </Paper>
          ) : (
            openAnnotaion === false &&
            viewAnnotation === true && (
              <Paper>
                <Grid style={{ padding: 10 }}>
                  <SwitchPDF />
                </Grid>

                <Grid
                  item
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "space-between",
                    width: "100%",
                    padding: 10,
                  }}
                >
                  <Typography variant="subtitle1">View Annotaion</Typography>
                  <Grid
                    onClick={() => setViewAnnotation(false)}
                    style={{ cursor: "pointer" }}
                  >
                    <CloseOutlined />
                  </Grid>
                </Grid>
                {viewAnnotationData.length !== 0 && (
                  <Grid
                    style={{
                      padding: 10,
                      overflowY: "scroll",
                      maxHeight: "550px",
                      width: "auto",
                    }}
                  >
                    <ViewAnntate
                      viewData={viewAnnotationData}
                      claimInfo={
                        claim.adjudicationDetails[selectedProcedureCode]
                      }
                    />
                  </Grid>
                )}
                {viewAnnotationData.length === 0 && <ImageLoader />}
              </Paper>
            )
          )}

          <FormDialog
            openDialog={ruleDialog}
            setOpenDialog={setRuleDialog}
            setRuleView={setRuleView}
            dialogData={ruleInfo}
            headerText={""}
            viewDataInComponent={"viewEditRule"}
            ruleView={ruleView}
            handleClick={handleCloseDialog}
            fullWidth={true}
            claimId={claim.id}
          />
          <FormDialog
            openDialog={openChangePDF}
            setOpenDialog={setOpenChangePDF}
            viewDataInComponent={"changePDF"}
            pdfData={pdfLink}
            handleOnClick={handleChangeDocument}
          />
        </Fragment>
      )}
      {claim.procedureCodes.length > 1 && (
        <Fragment>
          <Paper
            elevation={0}
            variant="outlined"
            square
            style={{ padding: 2, borderBottom: 0 }}
          >
            <Grid
              item
              container
              direction="row"
              justify="space-between"
              style={{ padding: 5 }}
            >
              <Grid
                item
                xs={8}
                style={{
                  overflowWrap: "break-word",
                  wordBreak: "break-word",
                  whiteSpace: "pre-wrap",
                }}
              >
                <Typography
                  variant="subtitle2"
                  color="primary"
                  style={{
                    maxWidth: "30ch",
                    fontWeight: 500,
                  }}
                  gutterBottom
                >
                  Case No.{claim.referenceClaimId}
                </Typography>
              </Grid>
              {iframeLoading === false && (
                <Grid item>
                  <NavigateToListClaims />
                </Grid>
              )}
            </Grid>

            <Grid item style={{ padding: 5 }}>
              <AdjudicationDetail
                result={claim.adjudicationResult}
                claim={claim}
              />
            </Grid>
          </Paper>
          <paper
            elevation={0}
            id={"leftPanelContainer"}
            variant="outlined"
            square
            className={customStyle.scrollBar}
            style={{
              padding: 2,
              flex: 1,
              height: `${Math.floor(window.innerHeight - top)}px`,
              maxHeight: `${Math.floor(window.innerHeight - top)}px`,
              maxWidth: "100%",
              overflow: "auto",
            }}
          >
            <AccordionPanel
              claim={claim}
              procedureDetails={procedureDetails}
              accordionId={"entityPanel"}
              iconDisplay={"RULE"}
              entityIconDisplay={true}
              setRuleView={setRuleView}
              handlePanelChange={handlePanelHeaderChange}
              accordionDetails={entitiesDetails}
              handleItemClick={handleItemClick}
              handleIconOneClick={handleRuleIconClick}
              ruleIdExists={ruleIdExists}
              documentUrlType={documentUrlType}
              documentUrl={documentUrl}
              setDocumentUrl={setDocumentUrl}
              setIsPdfOrImageView={setIsPdfOrImageView}
              setSelectedProcedureCode={setSelectedProcedureCode}
              setStopHighlight={setStopHighlight}
            />

            <FormDialog
              openDialog={ruleDialog}
              setOpenDialog={setRuleDialog}
              setRuleView={setRuleView}
              dialogData={ruleInfo}
              headerText={""}
              viewDataInComponent={"viewEditRule"}
              ruleView={ruleView}
              handleClick={handleCloseDialog}
              fullWidth={true}
              claimId={claim.id}
            />
          </paper>
        </Fragment>
      )}
    </>
  );
}

export default ClaimLeftPanelView;

function AdjudicationDetail({ result, claim }) {
  const colorText =
    result === "ACCEPTED"
      ? "#4caf50"
      : result === "REJECTED"
      ? "#f44336"
      : "#263238";

  const reasonText = claim?.adjudicationReason
    .toLowerCase()
    .includes("suspicious fraud case")
    ? "#F28C28"
    : claim?.adjudicationReason.toLowerCase().includes("fraud case")
    ? "#ff0000"
    : "#263238";
  const reasonFontWeight = claim?.adjudicationReason
    .toLowerCase()
    .includes("fraud case")
    ? "bold"
    : "normal";
  return (
    <Grid container>
      <Grid item>
        <Typography
          variant="body2"
          display="inline"
          style={{ marginRight: 5 }}
          gutterBottom
        >
          Verification Result:
        </Typography>
        <Typography
          variant="subtitle1"
          style={{ fontWeight: 500, color: `${colorText}` }}
          color="textPrimary"
          display="inline"
          gutterBottom
        >
          {result}
        </Typography>

        <Typography
          variant="body2"
          gutterBottom
          style={{ color: reasonText, fontWeight: reasonFontWeight }}
        >
          {` ${claim && claim?.adjudicationReason}`}
        </Typography>
      </Grid>
    </Grid>
  );
}
export function NavigateToListClaims(props) {
  const history = useHistory();
  return (
    <React.Fragment>
      <Button
        variant="contained"
        color="default"
        disableElevation
        onClick={() => {
          props.url === null
            ? history.push("/claims")
            : history.push(props.url);
        }}
      >
        Back
      </Button>
    </React.Fragment>
  );
}

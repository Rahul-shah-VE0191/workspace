import React, { useState, useEffect, Fragment } from "react";
import { useParams, useHistory } from "react-router-dom";

import styles from "../style";
import { NavigateToListClaims } from "./ListClaim";
import { ImageLoader } from "./Loader";
import { useLocation } from "react-router-dom";
import { withStyles, makeStyles } from "@material-ui/core/styles";

//import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import PictureAsPdfSharpIcon from "@material-ui/icons/PictureAsPdf";
import CustomNavigation from "./CustomNavigation/Navigation";
import ErrorIcon from "@material-ui/icons/Error";
import ListItemText from "@material-ui/core/ListItemText";
import { ListItemIcon } from "@material-ui/core";
import IconButton from "@material-ui/core/IconButton";
import { AuthContext } from "../../context/auth-context";
import Tooltip from "@material-ui/core/Tooltip";
import Moment from "moment";
import PDFViewer from "./PDFViewer/PDFViewer";
import PDFJSBackend from "./backends/pdfjs";
import FormButton from "../atoms/FormComponents/FormButton";
import {
  CacheDispatchContext,
  CacheStateContext,
} from "../../context/cache-context";

import { red, green, grey } from "@material-ui/core/colors";
import Style from "./style";
import Avatar from "@material-ui/core/Avatar";
import Alert from "@material-ui/lab/Alert";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Divider,
  Paper,
  Typography,
  Grid,
} from "@material-ui/core";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import ExpandLessIcon from "@material-ui/icons/ExpandLess";

import List from "@material-ui/core/List";
import ListItem from "@material-ui/core/ListItem";

import { formatDate, getClaimID, getFileName } from "../../utils/helper";
import useApiFetch from "../../hooks/useApiFetch";
import MouseClickPopUp from "../atoms/CustomComponents/MouseClickPopUp";
import ListItemSecondaryAction from "@material-ui/core/ListItemSecondaryAction";
import Loading from "../atoms/CustomComponents/Loading";
import OverlayLoader from "../atoms/CustomComponents/OverlayLoader";
import ClaimPageNotFound from "./ClaimPageNotFound";
import InfoIcon from "@material-ui/icons/Info";
import FormDialog from "../atoms/FormComponents/FormDialog";
import RulesView from "./RulesView";
import ClaimLeftPanelView from "./ClaimLeftPanelView";
import { SmallLightTooltip } from "../atoms/CustomComponents/ToolTipLight";
import HistoryIcon from "@mui/icons-material/History";
import FormMenu from "../atoms/FormComponents/FormMenu";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import FloaterButton from "../atoms/CustomComponents/FloatingButton";
import AddAnotate from "../annotations/AddAnotate";

// import { Document, Page, pdfjs } from 'react-pdf';
// pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const useStyles = makeStyles((theme) => ({
  ...styles(theme),
  paper: {
    flexGrow: 1,
    padding: theme.spacing(3),
    "& .Mui-expanded": {
      margin: 0,
    },
    "& .Mui-focused": {
      "background-color": "red",
    },
    // textAlign: 'center',
  },
  inferenceList: {
    // maxWidth: 360,
    backgroundColor: theme.palette.background.paper,
    display: "flex",
    overflow: "hidden",
    "flex-wrap": "wrap",
    "justify-content": "space-around",
    padding: "0px",
  },

  inferenceRow: {
    "font-size": "1rem",
    "line-height": "1.5",
    "letter-spacing": "0.00938em",
    padding: "8px 16px",
    width: "100%",
  },
  selectedRow: {
    "background-color": "rgba(0, 0, 0, 0.08)",
  },
  col: {
    overflow: "auto",
    "max-height": "85vh",
  },
  accordionRoot: {
    "& .Mui-expanded": {
      margin: 0,
      "min-height": 0,
    },
    "& .Mui-focused": {
      "background-color": "red",
    },
  },
  accordion: {
    width: "100%",
    "& .Mui-expanded": {
      margin: 0,
      "min-height": 0,
    },
    "& .Mui-focused": {
      "background-color": "green",
    },
    "& .MuiAccordionSummary-root:hover": {
      "background-color": "rgba(0, 0, 0, 0.08)",
    },
    "& .MuiAccordion-root.Mui-expanded": {
      margin: 0,
    },
  },
  diagnosisSummary: {
    margin: 0,
    padding: "0px 16px",
    "& .MuiAccordionSummary-content": {
      margin: "8px",
    },
  },
  diagnosisDetail: {
    "flex-wrap": "wrap",
    padding: theme.spacing(1),
  },
  ruleDetail: {
    "flex-wrap": "wrap",
    padding: "0",
  },
  uploadedDocs: {
    "& .MuiAccordionDetails-root": {
      padding: "0",
    },
  },
  wrapIconAndText: {
    verticalAlign: "middle",
    display: "inline-flex",
  },
}));

export default function ViewClaim(props) {
  const classes = useStyles();
  const { iframeLoading = false } = React.useContext(CacheStateContext);
  const apiFetch = useApiFetch();
  const history = useHistory();
  const location = useLocation().search;
  const auth = React.useContext(AuthContext);
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const { selectedDocumentName = {}, showAnnotations = false } =
    React.useContext(CacheStateContext);
  const { claimId } = useParams();
  const getbatchId = new URLSearchParams(location).get("batchId");
  const getAdjType = new URLSearchParams(location).get("adjType");
  const getBatchName = new URLSearchParams(location).get("batchName");
  const getorg = new URLSearchParams(location).get("org");
  const getshowAnnotations = new URLSearchParams(location).get(
    "showAnnotation"
  );
  const getCaseType = new URLSearchParams(location).get("caseType");
  const [claim, setClaim] = useState({});
  const [loading, setLoading] = useState(true);
  const [documentLoader, setDocumentLoader] = useState(false);
  const [inference, setInference] = useState({}); // selected inference
  const [inferenceIndex, setInferenceIndex] = React.useState(`procedures-0-0`);
  const [currentIndex, setCurrentIndex] = React.useState(1);
  const [isPdfOrImageView, setIsPdfOrImageView] = useState("image");
  const [isDocumentDeleted, setIsDocumentDeleted] = useState(true);
  const [documentUrl, setDocumentUrl] = useState("");
  const [error, setError] = useState(false);
  const [documentUrlType, setDocumentUrlType] = useState("");
  const [stopHighlight, setStopHighlight] = useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [infImageCoords, setinfImageCoords] = React.useState({});
  const [rerenderId, setRerenderId] = React.useState(1);
  const [rerenderIdText, setRerenderIdText] = React.useState("accordion_2");
  const [overlayloading, setOverlayLoading] = React.useState(false);
  const [alertMessage, setAlertMessage] = React.useState({
    type: "",
    message: "",
  });
  const [increaseSize, setIncreaseSize] = React.useState(false);
  const [caseToggle, setCaseToggle] = useState(getCaseType);
  const [openHistoryDialog, setOpenHistoryDialog] = React.useState(false);

  const getDefaultInference = (data = {}, fileName = "") => {
    const defInf =
      Object.entries(data).length > 0 && Object.entries(data)[0].length > 0
        ? Object.entries(data)[0]
            .map((detailKey, i) =>
              Object.entries(detailKey).find(
                (inference) =>
                  typeof inference[1] !== "string" &&
                  typeof inference[1] !== "boolean" &&
                  inference &&
                  inference[1] &&
                  inference[1].length > 0 &&
                  inference[1].some((inf) => inf.name !== undefined) &&
                  inference[1].some(
                    (arrInf) =>
                      arrInf &&
                      arrInf.documentUrl &&
                      arrInf.documentUrl.includes(fileName)
                  )
              )
            )
            .filter(
              (data) => data && data[1].filter((inf) => inf.name !== undefined)
            )
        : [];
    return defInf;
  };

  const buildAnnotationData = (claim, inferenceFound) => {
    const displayHighlight =
      inferenceFound && inferenceFound.foundDocumentAliases ? false : true;
    if (inferenceFound.x || inferenceFound.x === 0) {
      setinfImageCoords({
        x: inferenceFound.x,
        y: inferenceFound.y,
        width: inferenceFound.width,
        height: inferenceFound.height,
        imgWidth: inferenceFound.pageWidth || 1000,
        imgHeight: inferenceFound.pageHeight || 900,
        displayHighlight: displayHighlight,
      });

      const page =
        inferenceFound && inferenceFound.pageNumber
          ? inferenceFound.pageNumber
          : 0;
      setCurrentPage(Number(page));
    }
    return;
  };

  useEffect(() => {
    rerenderId > 100 ? setRerenderId(1) : setRerenderId(rerenderId + 1);
    return () => {
      cacheDispatch({
        type: "SET_SELECTED_DOCUMENT_NAME",
        payload: "",
      });
      setCurrentPage("");
    };
  }, []);

  useEffect(() => {
    // if (selectedDocumentName.length <= 0 || !claim || !claim.documents) return;
    rerenderId > 100 ? setRerenderId(1) : setRerenderId(rerenderId + 1);
    const idText = `accordion${claim && claim.id}_${rerenderId + 1}`;
    setRerenderIdText(idText);
  }, [claim]);

  useEffect(() => {
    apiFetch(
      `/claims/${claimId}?org=${
        getorg !== null || getorg !== undefined
          ? getorg
          : auth.state.organization
      }`
    )
      .then((data) => {
        // const defaultInference = getPrimaryProcedure(data).detail.procedures[0];
        //Find the document Name and fetch default inference
        const id = getClaimID(claimId);
        const fileName = getFileName(
          data.documents[0].original_document_url,
          id
        );
        const defaultInference = getDefaultInference(
          data.adjudicationDetails,
          fileName
        );
        const inferenceFound =
          defaultInference.length > 0 &&
          defaultInference[0] &&
          defaultInference[0][1].length > 0
            ? defaultInference[0][1][0]
            : [];
        const infIndex =
          defaultInference.length > 0
            ? `${defaultInference[0][0]}-0-0`
            : "procedures-0-0";

        setIsDocumentDeleted(data.delete_after_adjudication);
        setClaim(data);
        const words = [".png", ".jpg", ".jpeg"];
        const imageExtension = words.some((word) =>
          data.documents[0].original_document_url.toLowerCase().includes(word)
        );
        setDocumentUrlType(imageExtension);
        setDocumentUrl(data.documents[0].original_document_url);
        setLoading(false);
        setInferenceIndex(infIndex);

        if (
          imageExtension === true ||
          data.delete_after_adjudication === true
        ) {
          setIsPdfOrImageView("image");
          setInference(inferenceFound);
        } else {
          buildAnnotationData(data, inferenceFound);
          setIsPdfOrImageView("pdf");
        }
      })
      .catch((error) => {
        setLoading(false);
        setError(true);
      });
  }, [claimId]);

  useEffect(() => {
    // effect - to display document corresponding to selected inference
    if (!inference.documentUrl) return;

    // get the canvas element and its context
    const canvas = document.getElementById("canvas"),
      ctx = canvas.getContext("2d");

    canvas.width = canvas.width; // clear canvas for redraw
    setDocumentLoader(true);

    // create image
    let img = new Image();
    img.src =
      isDocumentDeleted === true
        ? `https://cev-test-ui.s3.ap-south-1.amazonaws.com/vitrayaDemoImage4.jpg`
        : inference.documentUrl;

    img.addEventListener("load", () => {
      const x = inference.x || 10,
        y = inference.y || 10,
        w = inference.width || 100,
        h = inference.height || 50;

      const imgWidth = img.width || inference.pageWidth,
        imgHeight = img.height || inference.pageHeight;

      // set canvas to image size.
      canvas.width = imgWidth;
      canvas.height = imgHeight;

      // draw the image on the canvas
      ctx.drawImage(img, 0, 0, imgWidth, imgHeight);
      // darken the image with a 50% black fill
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = "black";
      ctx.fillStyle = `rgba(0,0,0, 0.5)`;
      ctx.fillRect(0, 0, imgWidth, imgHeight);
      ctx.restore();

      // ctx.clip() the area to highlight
      // and redraw the whole image
      // (the image will draw only in the clipping region)
      ctx.save();
      isDocumentDeleted === true
        ? demoUserHighlight(ctx, inference, x, y, w, h)
        : defaultCanvasHighlight(ctx, img, imgWidth, x, y, w, h, imgHeight);
      //  ctx.clearRect(x, y, w, h);

      setDocumentLoader(false);
    });
  }, [inference]);

  useEffect(() => {
    if (isPdfOrImageView === "pdf") {
      setInference("");
    }
    if (isPdfOrImageView === "image") {
      setCurrentIndex(1);
    }
  }, [isPdfOrImageView]);

  const defaultCanvasHighlight = (
    ctx,
    img,
    imgWidth,
    x,
    y,
    w,
    h,
    imgHeight
  ) => {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(img, 0, 0, imgWidth, imgHeight);
    ctx.restore();
    const canvasDiv = document.getElementById("canvasDiv");
    canvasDiv && canvasDiv.scrollTo(x - 100, y - 100);
  };

  const demoUserHighlight = (ctx, inference) => {
    let x,
      y = 90;
    let lineHeight = 75;
    const font = "48px Arial";
    const page =
      inference && inference.pageNumber ? inference.pageNumber : "Not Found";
    const entityName = inferenceIndex.match(/[a-z]*-/)[0].split("-")[0];
    const documentName = getFileName(
      inference.documentUrl,
      claimId.split("-")[1]
    );
    const pageContent =
      page === "Not Found" ? `Page ${page}` : ` Refer to Page Number ${page}`;
    const text = `${entityName[0].toUpperCase()}${entityName.slice(
      1
    )} found in \n\ ${documentName.split("-")[0]} \n\ ${pageContent} \n\  `;

    ctx.font = font;
    ctx.textBaseline = "top";
    ctx.fillStyle = "#000";
    var lines = text.split("\n");
    for (var i = 0; i < lines.length; ++i) {
      x = i === 0 ? 110 : 90;
      ctx.fillText(lines[i], x, y);
      y += lineHeight;
    }
    ctx.restore();
    const canvasDiv = document.getElementById("canvasDiv");
    canvasDiv.scrollTo(1, 1);
  };
  const handleRerunClick = (claimId) => {
    setOverlayLoading(true);
    let formData = new FormData();
    formData.append("status", "OCRED");
    formData.append("rerunFlag", true);
    formData.append("adjudicate", true);
    const finalData = {
      method: "PUT",
      data: formData,
    };

    apiFetch(
      `/claims/${claimId}?org=${
        getorg !== null ? getorg : auth.state.organization
      }`,
      finalData
    )
      .then((data) => {
        setOverlayLoading(false);
        setClaim(data);
        setRerenderId(rerenderId + 1);
        const idText = `accordion${data && data.id}_${rerenderId + 1}`;
        setRerenderIdText(idText);
      })
      .catch((e) => {
        setOverlayLoading(false);
        setAlertMessage({
          type: "error",
          message: `Rerun Failed for claim : ${claimId}`,
        });
      });
  };
  const handleActionType = (actionType) => {
    actionType === "Run Verification" && handleRerunClick(claim.id);
    actionType === "Claim History" && setOpenHistoryDialog(true);
  };

  if (loading) return <Loading />;
  if (error === true) return <ClaimPageNotFound />;

  function handleChangeCase(caseType) {
    getCaseType !== caseType &&
      apiFetch(
        `/claims/search?preauth_claim_search=true`,
        { query: claim.referenceClaimId.trim(), caseType: [caseType] },
        "JSON"
      )
        .then((data) => {
          data.length !== 0 &&
            history.replace(
              `/claims/${
                data[0].id
              }?showAnnotation=${showAnnotations}&&caseType=${
                data[0].caseType !== undefined
                  ? data[0].caseType
                  : data[0].case_type
              }`
            );
          data.length !== 0 && setCaseToggle(caseType);
          data.length === 0 &&
            alert(`No ${caseType} for this ${claim.referenceClaimId}`);
        })
        .catch((error) => alert(error));
  }
  return (
    <React.Fragment>
      <Grid container spacing={2}>
        <Grid
          item
          lg={increaseSize === false ? 3 : 5}
          md={increaseSize === false ? 2 : 5}
          key={rerenderIdText}
        >
          {
            /*Using first procedure(hardcoded)- just to evaluate it falls under new rules change*/

            claim &&
            claim.adjudicationDetails &&
            claim.adjudicationDetails &&
            claim.adjudicationDetails[claim.procedureCodes[0]] &&
            "procedureRule" in
              claim.adjudicationDetails[claim.procedureCodes[0]] &&
            claim.adjudicationDetails[claim.procedureCodes[0]][
              "procedureRule"
            ] !== null ? (
              <ClaimLeftPanelView
                claim={claim}
                setClaim={setClaim}
                setAlertMessage={setAlertMessage}
                setInference={setInference}
                documentUrl={documentUrl}
                setDocumentUrl={setDocumentUrl}
                setIsPdfOrImageView={setIsPdfOrImageView}
                inferenceIndex={inferenceIndex}
                setInferenceIndex={setInferenceIndex}
                isDocumentDeleted={isDocumentDeleted}
                setCurrentPage={setCurrentPage}
                documentUrlType={documentUrlType}
                buildAnnotationData={buildAnnotationData}
                setOverlayLoading={setOverlayLoading}
                getbatchId={getbatchId}
                getAdjType={getAdjType}
                getorg={getorg}
                getBatchName={getBatchName}
                setIncreaseSize={setIncreaseSize}
                showAnnotation={getshowAnnotations}
                setStopHighlight={setStopHighlight}
              />
            ) : (
              <LeftSection
                claim={claim}
                setClaim={setClaim}
                setAlertMessage={setAlertMessage}
                setInference={setInference}
                setDocumentUrl={setDocumentUrl}
                setIsPdfOrImageView={setIsPdfOrImageView}
                inferenceIndex={inferenceIndex}
                setInferenceIndex={setInferenceIndex}
                isDocumentDeleted={isDocumentDeleted}
                setCurrentPage={setCurrentPage}
                documentUrlType={documentUrlType}
                buildAnnotationData={buildAnnotationData}
                setOverlayLoading={setOverlayLoading}
                showAnnotation={getshowAnnotations}
                auth={auth}
                documentUrl={documentUrl}
              />
            )
          }
        </Grid>
        <Grid item xs>
          {auth &&
            auth.state &&
            auth.state.organization &&
            iframeLoading === false && (
              <Grid container direction="row" justify="space-between">
                <Grid item xs={5}>
                  {alertMessage && alertMessage.message && (
                    <Alert severity={`${alertMessage.type}`}>
                      {alertMessage.message}
                    </Alert>
                  )}
                </Grid>
                {/* <Grid xs={7} item style={{display:'flex',justifyContent:'space-between',cursor:'pointer', marginBottom:5}} >
                    <ToggleButtonGroup
                    color="primary"
                    value={caseToggle}
                    exclusive              
                    >
                      <ToggleButton value="SETTLEMENT"  onClick={()=>{handleChangeCase('SETTLEMENT');}}>Settlement</ToggleButton>
                      <ToggleButton value="PRE_AUTH" onClick={()=>{handleChangeCase('PRE_AUTH');}}>Pre Authorization</ToggleButton>
                      
                    </ToggleButtonGroup>
                    <FormMenu 
                      options={["Claim History","Run Verification"]}
                      handleMenuItemClick={handleActionType}
                      selectOptionOnly={true}
                      name="Actions"
                      />
                 </Grid> */}
                {/* <Grid item style={{display:'flex',justifyContent:'space-between',cursor:'pointer'}}  onClick={()=>setOpenHistoryDialog(true)}>
                <p style={{marginTop:0,marginRight:4,color:'#3F51B5'}}>view claim history</p>
                <HistoryIcon />
               </Grid>*/}
                <Grid item style={{ marginBottom: 5, display: "flex" }}>
                  <FormButton
                    buttonText="Run Verification"
                    color="disabled"
                    size="small"
                    maxHeight={21}
                    disabled={
                      claim &&
                      "rerunStatus" in claim &&
                      claim.rerunStatus === "INPROGRESS"
                    }
                    handleButtonClick={() => handleRerunClick(claim.id)}
                  />
                </Grid>
              </Grid>
            )}

          <Grid item xs={12}>
            <RightSection
              claimId={claim.id}
              docUrl={inference.documentUrl}
              showLoader={documentLoader}
              documentUrl={documentUrl}
              isPdfOrImageView={isPdfOrImageView}
              setInference={setInference}
              currentIndex={currentIndex}
              setCurrentIndex={setCurrentIndex}
              infImageCoords={infImageCoords}
              currentPage={currentPage}
              inference={inference}
              claim={claim}
              stopHighlight={stopHighlight}
              setStopHighlight={setStopHighlight}
            />
          </Grid>
        </Grid>
      </Grid>
      <FormDialog
        openDialog={openHistoryDialog}
        setOpenDialog={setOpenHistoryDialog}
        viewDataInComponent="claimHistory"
      />
      {overlayloading === true && <OverlayLoader openLoader={overlayloading} />}
    </React.Fragment>
  );
}

function RightSection({
  claimId,
  docUrl,
  showLoader,
  documentUrl,
  isPdfOrImageView,
  setInference,
  currentIndex,
  setCurrentIndex,
  inference,
  currentPage,
  claim,
  infImageCoords,
  stopHighlight,
  setStopHighlight,
}) {
  const [numPages, setNumPages] = useState(null);
  //const [currentIndex, setCurrentIndex] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [fileNamePage, setFileNamePage] = useState("");
  const canvasdiv = document.getElementById("canvasDiv");
  const canvasPos = canvasdiv && canvasdiv.getBoundingClientRect();

  const top = canvasPos ? Math.floor(canvasPos.top) + 20 : 100;

  const pageRef =
    numPages == null
      ? [React.createRef()]
      : Array.from(Array(numPages + 1).keys()).map(() => React.createRef());

  //const classes = useStyles();
  React.useEffect(() => {
    if (
      (docUrl && docUrl.length <= 0) ||
      docUrl === undefined ||
      claimId == undefined
    )
      return;
    const id = getClaimID(claimId);
    const fileName = getFileName(docUrl, id);
    const result =
      fileName && fileName.length > 0
        ? fileName.split(/.jpg|.png|.jpeg/)[0]
        : fileName;
    setFileNamePage(result);
  }, [docUrl, claimId]);

  React.useEffect(() => {
    if (
      currentIndex === "" ||
      numPages === null ||
      pageRef === undefined ||
      pageRef[Number(currentIndex)] === undefined ||
      pageRef[Number(currentIndex)].current === undefined
    )
      return;
    setTimeout(function () {
      pageRef &&
        pageRef[Number(currentIndex)] &&
        pageRef[Number(currentIndex)].current &&
        pageRef[Number(currentIndex)].current.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "start",
        });
    }, 1);
  }, [currentIndex]);

  function onDocumentLoadSuccess({ numPages }) {
    setCurrentIndex(1);
    setNumPages(numPages);
  }

  return (
    <Grid id="pdfContainer" item xs container direction="column">
      {isPdfOrImageView === "pdf" ? (
        <Fragment>
          <PDFViewer
            backend={PDFJSBackend}
            src={documentUrl}
            height={`${Math.floor(window.innerHeight - top + 20)}px`}
            currentPage={currentPage}
            infImageCoords={infImageCoords}
            claimId={claimId}
            stopHighlight={stopHighlight}
            setStopHighlight={setStopHighlight}
          />
        </Fragment>
      ) : (
        <Fragment>
          {/*showLoader && <ImageLoader />*/}
          <Grid item>
            {docUrl && fileNamePage && fileNamePage.length > 0 && (
              <Typography variant="overline" display="block" gutterBottom>
                {/*
                  docUrl.match(
                    /s3\.amazonaws\.com\/[^\/]+\/(.*?\.(?:png|jpg|jpeg))/i
                  )[1]
                  */}
                {fileNamePage}
              </Typography>
            )}
          </Grid>
          <Grid
            item
            id="canvasDiv"
            container
            style={{
              flex: 1,
              maxHeight: `${Math.floor(window.innerHeight - top)}px`,
              maxWidth: "100%",
              overflow: "auto",
            }}
          >
            {docUrl && inference && inference.documentUrl && (
              <canvas id="canvas"></canvas>
            )}
          </Grid>
        </Fragment>
      )}
    </Grid>
  );
}

function LeftSection({
  claim,
  setInference,
  setIsPdfOrImageView,
  setDocumentUrl,
  inferenceIndex,
  setInferenceIndex,
  isDocumentDeleted,
  setCurrentPage,
  documentUrlType,
  buildAnnotationData,
  auth,
  showAnnotation,
  documentUrl,
}) {
  //const {setDocumentUrl, setIsPdfView }=props
  const [claimDetailsDisplay, setClaimDetailsDisplay] = useState(false);
  const [procedureCodeDetails, setProcedureCodeDetails] = useState([]);
  const [top, setTop] = useState(100);
  const { iframeLoading = false } = React.useContext(CacheStateContext);
  const { selectedDocumentName = {} } = React.useContext(CacheStateContext);
  const [listSelectedName, setListSelectedName] = React.useState("");
  const [showPED, setShowPED] = React.useState(false);
  const [openAnnotaion, setOpenAnnotaion] = useState(false);
  const [pdfName, setPDFName] = useState("PDF-1");
  const [openChangePDF, setOpenChangePDF] = useState(false);
  const apiFetch = useApiFetch();
  const pdfLink = [];
  const classes = useStyles();
  const customStyle = Style();

  useEffect(() => {
    const leftPanelDiv = document.getElementById("leftPanelContainer");
    const leftPanelPos = leftPanelDiv && leftPanelDiv.getBoundingClientRect();
    setTop(leftPanelPos ? leftPanelPos.top + 15 : 100);
  }, [claimDetailsDisplay]);

  //Fetch ProcedureCode details for Procedure Name Display
  useEffect(() => {
    const pcodes =
      claim &&
      claim.procedureCodes &&
      claim.procedureCodes !== null &&
      claim.procedureCodes.length > 0
        ? claim.procedureCodes
        : [];
    apiFetch(`/procedures/search`, { procedureCodes: pcodes }, "JSON")
      .then((data) => setProcedureCodeDetails(data))
      .catch((e) => {
        console.log(e);
      });
  }, [claim]);

  const handlePEDClick = (item, name) => {
    setListSelectedName(name);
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
  const handleChangeDocument = (value) => {
    sessionStorage.setItem("documentName", value.id);
    value.url !== documentUrl && setDocumentUrl(value.url);
    setPDFName(value.displayText);
    setOpenChangePDF(false);
  };

  return (
    <Fragment>
      <Paper
        elevation={0}
        variant="outlined"
        square
        style={{ padding: 10, borderBottom: 0 }}
      >
        <Grid item container direction="row" justify="space-between">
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
              component="h4"
              variant="subtitle1"
              color="primary"
              style={{
                maxWidth: "30ch",
                fontWeight: 500,
                fontSize: 18,
              }}
              gutterBottom
            >
              Case No. {claim.referenceClaimId}
            </Typography>
          </Grid>
          {iframeLoading === false && (
            <Grid item>
              <NavigateToListClaims />
            </Grid>
          )}
        </Grid>
        <Grid item>
          <Typography
            variant="body2"
            className={classes.wrapIconAndText}
            gutterBottom
            onClick={() => {
              setClaimDetailsDisplay(!claimDetailsDisplay);
            }}
          >
            Claim Details
            <ExpandMoreIcon
              fontSize="large"
              color="disabled"
              style={{ fontSize: "1.5rem" }}
            />
          </Typography>
        </Grid>
        {claimDetailsDisplay && (
          <Grid item style={{ padding: 10 }}>
            <Typography
              variant="h6"
              style={{ opacity: "0.7", fontSize: "18px", fontWeight: 450 }}
              gutterBottom
            >
              Claim {claim.id}
            </Typography>
            <Typography
              variant="body2"
              display="inline"
              gutterBottom
              style={{ paddingRight: 5 }}
            >
              Created by
            </Typography>
            <Typography
              variant="subtitle2"
              display="inline"
              gutterBottom
              style={{ paddingRight: 5 }}
            >
              {claim.createdBy}
            </Typography>
            <Typography
              variant="body2"
              display="inline"
              gutterBottom
              style={{ paddingRight: 5 }}
            >
              on
            </Typography>

            <Typography variant="subtitle2" display="inline" gutterBottom>
              {formatDate(claim.createdOn)}
            </Typography>
            <Grid item>
              <Typography
                variant="body2"
                gutterBottom
                display="inline"
                style={{ paddingRight: 5 }}
              >
                Verified
              </Typography>
              <Typography
                variant="body2"
                display="inline"
                gutterBottom
                style={{ paddingRight: 5 }}
              >
                on
              </Typography>

              <Typography variant="subtitle2" display="inline" gutterBottom>
                {Moment(claim.lastVerifiedOn).format("YYYY-MM-DD")}
              </Typography>
            </Grid>
            <Grid item>
              <Typography
                variant="body2"
                gutterBottom
                style={{ paddingRight: 5 }}
                display="inline"
              >
                Modified
              </Typography>
              <Typography
                variant="body2"
                display="inline"
                gutterBottom
                style={{ paddingRight: 5 }}
              >
                on
              </Typography>
              <Typography variant="subtitle2" display="inline" gutterBottom>
                {Moment(claim.lastModifiedOn).format("YYYY-MM-DD")}
              </Typography>
            </Grid>
            <Grid item>
              <Typography
                variant="body2"
                display="inline"
                gutterBottom
                style={{ paddingRight: 5 }}
              >
                Modified
              </Typography>
              <Typography
                variant="body2"
                display="inline"
                gutterBottom
                style={{ paddingRight: 5 }}
              >
                By
              </Typography>

              <Typography variant="subtitle2" display="inline" gutterBottom>
                {claim.lastModifiedBy}
              </Typography>
            </Grid>
            <PatientDetail
              patient={claim.patient}
              procedure={claim.procedureName}
            />
            <Grid item>
              <UploadedDocs
                docs={claim.documents}
                claimId={claim.id}
                setDocumentUrl={setDocumentUrl}
                setIsPdfOrImageView={setIsPdfOrImageView}
                isDocumentDeleted={isDocumentDeleted}
                documentUrlType={documentUrlType}
              />
            </Grid>
          </Grid>
        )}

        <Grid item>
          <AdjudicationDetail
            result={claim.adjudicationResult}
            reasons={claim.rejectionReasons}
          />
        </Grid>
      </Paper>
      {openAnnotaion === false ? (
        <Paper
          elevation={0}
          id={"leftPanelContainer"}
          variant="outlined"
          square
          className={customStyle.scrollBar}
          style={{
            padding: 20,

            flex: 1,
            height: `${Math.floor(window.innerHeight - top)}px`,
            maxHeight: `${Math.floor(window.innerHeight - top)}px`,
            maxWidth: "100%",
            overflow: "auto",
          }}
        >
          <Grid container direction="column">
            <Grid item>
              {claim &&
                claim.adjudicationDetails &&
                Object.entries(claim.adjudicationDetails).map(
                  (detail) =>
                    detail &&
                    detail[1] &&
                    detail[1].verificationResponse &&
                    Object.keys(detail[1].verificationResponse).length > 0 && (
                      <RulesDetail
                        procedureCode={detail[0]}
                        viewData={detail[1]}
                        claim={claim}
                        setCurrentPage={setCurrentPage}
                        documentUrlType={documentUrlType}
                        setDocumentUrl={setDocumentUrl}
                        buildAnnotationData={buildAnnotationData}
                        isDocumentDeleted={isDocumentDeleted}
                        setIsPdfOrImageView={setIsPdfOrImageView}
                        inferenceIndex={inferenceIndex}
                        setInferenceIndex={setInferenceIndex}
                        claimId={claim.id}
                        setInference={setInference}
                        claimResult={claim.adjudicationResult}
                        procedureCodeDetails={procedureCodeDetails}
                      />
                    )
                )}
              <ProcedureDetail
                details={claim.adjudicationDetails}
                claimResult={claim.adjudicationResult}
                setInference={setInference}
                setIsPdfOrImageView={setIsPdfOrImageView}
                inferenceIndex={inferenceIndex}
                setInferenceIndex={setInferenceIndex}
                claimId={claim.id}
                procedureCodeDetails={procedureCodeDetails}
                setCurrentPage={setCurrentPage}
                documentUrlType={documentUrlType}
                buildAnnotationData={buildAnnotationData}
                claim={claim}
                isDocumentDeleted={isDocumentDeleted}
              />
            </Grid>
            <Grid item container direction="column">
              <Grid item>
                {claim &&
                  claim.procedureCodes &&
                  claim.procedureCodes.length > 0 &&
                  claim.procedureCodes.map((proc_code) => {
                    return claim &&
                      claim.adjudicationDetails &&
                      claim.adjudicationDetails[proc_code] &&
                      claim.adjudicationDetails[proc_code]
                        .pre_existing_diseases &&
                      claim.adjudicationDetails[proc_code].pre_existing_diseases
                        .length > 0 ? (
                      <Fragment>
                        <Grid
                          item
                          container
                          direction="row"
                          style={{ cursor: "pointer" }}
                          onClick={() => {
                            setShowPED(!showPED);
                          }}
                          justify="space-between"
                        >
                          <Grid item>
                            <Typography variant="caption" gutterBottom>
                              Pre Existing Diseases
                            </Typography>
                          </Grid>
                          <Grid item>
                            {showPED ? (
                              <ExpandLessIcon
                                fontSize="medium"
                                color="disabled"
                                style={{ fontSize: "1.5rem" }}
                              />
                            ) : (
                              <ExpandMoreIcon
                                fontSize="medium"
                                color="disabled"
                                style={{ fontSize: "1.5rem" }}
                              />
                            )}
                          </Grid>
                        </Grid>
                        {showPED &&
                          claim.adjudicationDetails[
                            proc_code
                          ].pre_existing_diseases.map((ped, index) => (
                            <Box
                              style={{
                                padding: 2,
                                cursor: "pointer",
                                backgroundColor: `${
                                  listSelectedName ===
                                  `preExisitingDisease_${index}`
                                    ? "#f5f5f5"
                                    : ""
                                }`,
                              }}
                              onClick={() =>
                                handlePEDClick(
                                  ped,
                                  `preExisitingDisease_${index}`
                                )
                              }
                              id={`preExisitingDisease_${index}`}
                            >
                              <Typography
                                variant="body2"
                                style={{
                                  color: `${
                                    ped.found === true ? green[500] : red[500]
                                  }`,
                                }}
                                gutterBottom
                              >
                                {ped.name}
                              </Typography>
                            </Box>
                          ))}
                      </Fragment>
                    ) : (
                      <Fragment>
                        {claim.adjudicationDetails &&
                          claim.adjudicationDetails[proc_code] &&
                          "pre_existing_diseases" in
                            claim.adjudicationDetails[proc_code] && (
                            <Box>
                              <Typography
                                variant="caption"
                                style={{
                                  color: red[500],
                                }}
                                gutterBottom
                              >
                                {"Pre Existing Disease not found"}
                              </Typography>
                            </Box>
                          )}
                      </Fragment>
                    );
                  })}
              </Grid>
            </Grid>
          </Grid>
          {auth.state.organization === "vitraya" &&
            claim.annotated !== true &&
            (showAnnotation === "true" || showAnnotation === true) && (
              <FloaterButton
                text={"Add Annotation"}
                setOpenAnnotaion={setOpenAnnotaion}
              />
            )}
        </Paper>
      ) : (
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
            claimInfo={claim.adjudicationDetails[claim.procedureCodes[0]]}
            claim={claim}
            procedureCode={claim.procedureCodes[0]}
            oldCases={true}
            //setRuleView={setRuleView}
          />
        </Paper>
      )}
      <FormDialog
        openDialog={openChangePDF}
        setOpenDialog={setOpenChangePDF}
        viewDataInComponent={"changePDF"}
        pdfData={pdfLink}
        handleOnClick={handleChangeDocument}
      />
    </Fragment>
  );
}

function UploadedDocs({
  docs,
  claimId,
  setDocumentUrl,
  setIsPdfOrImageView,
  isDocumentDeleted,
  documentUrlType,
}) {
  const classes = useStyles();
  const [expanded, setExpanded] = useState(false);
  const auth = React.useContext(AuthContext);

  function handleAccordionClick() {
    setExpanded((expanded) => !expanded);
  }
  function documentPreview(url) {
    setDocumentUrl(url);
    documentUrlType === true
      ? setIsPdfOrImageView("image")
      : setIsPdfOrImageView("pdf");
  }

  function downloadFile(url) {
    // To downloadFile
    window.location.href = url;
  }

  return (
    <Box mb={2}>
      <Accordion
        expanded={expanded}
        onChange={handleAccordionClick}
        className={classes.uploadedDocs}
        disabled={isDocumentDeleted === true}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          Documents
        </AccordionSummary>
        <Divider style={{ width: "100%" }} />
        <AccordionDetails>
          <List>
            {docs &&
              docs != null &&
              docs.map((doc, i) => {
                const url = doc.original_document_url;
                const id = getClaimID(claimId);
                if (!id) return null;
                const file_extract = getFileName(url, id);
                const filename = file_extract
                  ? file_extract
                  : `document_${i}.pdf`;
                if (!filename) return null;

                return (
                  <ListItem
                    key={`${id}_${i}`}
                    button
                    onClick={() => documentPreview(url)}
                  >
                    <PictureAsPdfSharpIcon
                      onClick={() => downloadFile(url)}
                      style={{ color: red[500], paddingRight: 5 }}
                    />
                    <Typography
                      variant="caption"
                      display="inline"
                      style={{
                        overflowWrap: "break-word",
                        wordBreak: "break-word",
                      }}
                    >
                      {filename}
                    </Typography>
                  </ListItem>
                );
              })}
          </List>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}

function ProcedureDetail({
  details,
  setInference,
  setIsPdfOrImageView,
  inferenceIndex,
  setInferenceIndex,
  claimId,
  procedureCodeDetails,
  claimResult,
  setCurrentPage,
  documentUrlType,
  claim,
  buildAnnotationData,
  isDocumentDeleted,
}) {
  const classes = useStyles();

  // selected inference index, stored to highlight currently selected row

  function handleInferenceSelect(id, row) {
    setInferenceIndex(id);

    if (documentUrlType === true || isDocumentDeleted === true) {
      setIsPdfOrImageView("image");
      setInference(row);
    } else {
      setIsPdfOrImageView("pdf");
      buildAnnotationData(claim, row);
    }
  }

  return (
    <>
      {details &&
        details !== null &&
        Object.entries(details).some(
          (item) =>
            (item[1] && !item[1].verificationResponse) ||
            (item[1] &&
              item[1].verificationResponse &&
              Object.keys(item[1].verificationResponse).length <= 0)
        ) &&
        Object.keys(details).map((key, i) => {
          const id = `detail-${i}`;
          const detail = details[key];
          const matchedPCode =
            procedureCodeDetails.length > 0
              ? procedureCodeDetails.find(
                  (pcDetail) => pcDetail.procedure_code === key
                )
              : "";
          detail.name = key;
          detail.procedureCodeName =
            matchedPCode && matchedPCode.name ? matchedPCode.name : "";
          return (
            <AccordionDisplay
              id={id}
              row={detail}
              defaultExpanded={detail.primary ? id : ""}
              rowColor={
                detail.adjudicationResult === "ACCEPTED" ? "green" : "red"
              }
              style={
                {
                  // display: 'block',
                  // 'overflow-y': 'scroll',
                  // 'overflow-x': 'hidden',
                  //  height: 500,
                }
              }
              key={id}
            >
              <InferenceDetail
                pIndex={i}
                procedureCode={Object.keys(details)}
                currentProcedureCode={detail.name}
                claimId={claimId}
                procedures={detail.procedures}
                diagnoses={detail.diagnoses}
                evidenceKeywords={detail.evidence}
                clinicalAttributeKeywords={detail.clinicalAttribute || []}
                documents={detail.document}
                tissues={detail.tissue}
                drugs={detail.drug}
                selected={inferenceIndex}
                onSelect={handleInferenceSelect}
                details={details}
                claimResult={claimResult}
              />
            </AccordionDisplay>
          );
        })}
    </>
  );
}

function LeftKeyWordMenuItemDisplay(props) {
  const {
    entityName,
    menuItems,
    pIndex,
    selected,
    onSelect,
    moduleErrorData,
    handlePopupSubmit,
    moduleSelectedMenuItem,
    viewError,
    currentProcedureCode,
    setViewError,
    claimResult,
  } = props;

  const [foundList, setFoundList] = React.useState([]);
  const [notFoundList, setNotFoundList] = React.useState([]);
  const { selectedDocumentName = {} } = React.useContext(CacheStateContext);
  const { claimId } = useParams();

  useEffect(() => {
    if (menuItems.length <= 0) return;
    let found = [];
    let notFound = [];
    menuItems.filter((item) =>
      item && item.found !== undefined
        ? item.found === true && item.name
          ? (found = [...found, item])
          : (notFound = [...notFound, item])
        : item && item.name
        ? (found = [...found, item])
        : ""
    );
    let documentsKeysList = [];

    let extractedName = "";
    documentsKeysList = found.filter((word) => {
      const id = getClaimID(claimId);
      extractedName = getFileName(word.documentUrl, id);
      return extractedName === selectedDocumentName;
    });

    const finalKeywordList =
      !extractedName || extractedName.length <= 0 ? found : documentsKeysList;

    setFoundList(finalKeywordList);
    setNotFoundList(notFound);
  }, [menuItems, selectedDocumentName]);

  const classes = useStyles();
  const auth = React.useContext(AuthContext);

  return (
    <React.Fragment>
      {foundList && foundList.length > 0 && (
        <ListItem>
          <Typography variant="subtitle1" style={{ color: "green" }}>
            Present
          </Typography>
        </ListItem>
      )}
      {foundList &&
        foundList.length > 0 &&
        foundList !== null &&
        foundList.map((item, i) => {
          const id = `${entityName}-${pIndex}-${i}`;

          return (
            <React.Fragment key={`listItem_${i}`}>
              {item && (
                <ListItem
                  button
                  className={classes.inferenceRow}
                  selected={id === selected}
                  onClick={() => onSelect(id, item)}
                  key={id}
                  ContainerComponent="div"
                >
                  <ListItemText primary={item.name} />
                  <ListItemIcon />
                  {auth.state.organization === "vitraya" && (
                    <ListItemSecondaryAction>
                      <MouseClickPopUp
                        placement="left"
                        keywordModule={entityName}
                        keyword={item.name}
                        moduleErrorData={moduleErrorData}
                        handlePopupSubmit={handlePopupSubmit}
                        moduleSelectedMenuItem={moduleSelectedMenuItem}
                        viewError={viewError}
                        currentProcedureCode={currentProcedureCode}
                      >
                        <Grid item container direction="row">
                          <ErrorIconDisplay
                            setViewError={setViewError}
                            moduleErrorData={moduleErrorData}
                            moduleSelectedMenuItem={moduleSelectedMenuItem}
                            index={i}
                            id={id}
                          />
                        </Grid>
                      </MouseClickPopUp>
                    </ListItemSecondaryAction>
                  )}
                </ListItem>
              )}
            </React.Fragment>
          );
        })}
      <React.Fragment>
        {claimResult !== "ACCEPTED" &&
          notFoundList &&
          notFoundList.length > 0 && (
            <ListItem>
              <Typography variant="subtitle1" style={{ color: "red" }}>
                Absent
              </Typography>
            </ListItem>
          )}
        {claimResult !== "ACCEPTED" &&
          notFoundList &&
          notFoundList.length > 0 &&
          notFoundList !== null &&
          notFoundList.map((item, i) => {
            const id = `procedures-not-found-${i}`;
            return (
              <ListItem
                button
                key={id}
                ContainerComponent="div"
                style={{ cursor: "default", backgroundColor: "#fff" }}
              >
                <ListItemText primary={item.standardName} />
              </ListItem>
            );
          })}
      </React.Fragment>
    </React.Fragment>
  );
}

function InferenceDetail({
  pIndex,
  procedureCode,
  claimId,
  procedures,
  diagnoses,
  evidenceKeywords,
  clinicalAttributeKeywords,
  documents,
  tissues,
  drugs,
  selected,
  onSelect,
  currentProcedureCode,
  details,
  claimResult,
}) {
  const apiFetch = useApiFetch();
  const { errorMenuList = [], claimsErrorData = {} } =
    React.useContext(CacheStateContext);
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const [viewError, setViewError] = React.useState(false);

  const [procedureErrorData, setProcedureErrorData] = React.useState([]);
  const [selectedProcedureMenuItem, setSelectedProcedureMenuItem] =
    React.useState([]);
  let index = 0;

  useEffect(() => {
    cacheDispatch({ type: "SET_ADJUDICATION_DETAILS", payload: details });
  }, [details]);

  useEffect(() => {
    apiFetch(`/annotationErrorCategory`)
      .then((data) => {
        cacheDispatch({ type: "SET_ERROR_MENU_LIST", payload: data });
      })
      .catch((error) => console.log(error));
  }, []);

  useEffect(() => {
    if (claimId === "") return;
    let stateData = { initial: true };
    for (const pcode of procedureCode) {
      stateData = {
        ...stateData,
        ...{
          [`${pcode}`]: {
            procedures: [],
            diagnoses: [],
            evidence: [],
            document: [],
            tissue: [],
            drug: [],
          },
        },
      };
    }
    fetchClaimErrorDetails(claimId, stateData);
  }, [claimId]);

  useEffect(() => {
    if (!(claimsErrorData && claimsErrorData.annotation)) return;
    if (
      claimsErrorData &&
      currentProcedureCode &&
      claimsErrorData.annotation &&
      claimsErrorData.annotation[currentProcedureCode] &&
      claimsErrorData.annotation[currentProcedureCode][`procedures`]
    ) {
      setProcedureErrorData(
        claimsErrorData.annotation[currentProcedureCode][`procedures`]
      );
    }
  }, [claimsErrorData, currentProcedureCode]);

  useEffect(() => {
    if (errorMenuList.length <= 0) return;

    let sData = [];
    if (procedureErrorData.length <= 0) {
      setSelectedProcedureMenuItem(sData);
    } else {
      procedureErrorData.map((edata) => {
        const filteredResult = errorMenuList.filter(
          (errData) => errData.id === edata.category
        );
        return (sData = [...sData, ...filteredResult]);
      });
      setSelectedProcedureMenuItem(sData);
    }
  }, [procedureErrorData, errorMenuList]);

  const fetchClaimErrorDetails = (claimId, stateData = {}) => {
    apiFetch(`/claims/${claimId}/annotation`)
      .then((data) => {
        if (data === null) {
          cacheDispatch({
            type: "SET_CLAIMS_ERROR_DATA",
            payload: {
              annotation: { ...stateData },
            },
          });
        } else {
          cacheDispatch({ type: "SET_CLAIMS_ERROR_DATA", payload: data });
        }
      })
      .catch((e) => console.log(e));
  };

  const handlePopupSubmit = (data, editError = false) => {
    let errorData = {};
    if (claimsErrorData.annotation.initial) {
      delete data.annotation.initial;
      errorData = JSON.stringify(data);
    } else if (editError === true || claimsErrorData.annotation) {
      errorData = { method: "PUT", data: JSON.stringify(data) };
    } else {
      errorData = JSON.stringify(data);
    }

    apiFetch(`/claims/${claimId}/annotation`, errorData)
      .then((data) => {
        fetchClaimErrorDetails(claimId);
      })
      .catch((error) => console.log(error));
  };

  return (
    <Paper
      elevation={0}
      square
      style={{
        width: "100%",
      }}
    >
      {/*procedures */}
      {claimResult === "ACCEPTED" &&
      procedures.some(
        (procedure) => procedure && procedure.found && procedure.found === true
      ) === false
        ? ""
        : procedures &&
          procedures.length > 0 && (
            <React.Fragment>
              <Grid container>
                <Grid item style={{ padding: "15px" }}>
                  <Typography variant="button">
                    {`${(index = index + 1)}. Procedures`}
                  </Typography>
                </Grid>
              </Grid>
              <Divider style={{ width: "100%" }} />
              <LeftKeyWordMenuItemDisplay
                index={index}
                entityName="procedures"
                menuItems={procedures}
                pIndex={pIndex}
                selected={selected}
                onSelect={onSelect}
                moduleErrorData={procedureErrorData}
                handlePopupSubmit={handlePopupSubmit}
                moduleSelectedMenuItem={selectedProcedureMenuItem}
                viewError={viewError}
                currentProcedureCode={currentProcedureCode}
                setViewError={setViewError}
                claimResult={claimResult}
              />
            </React.Fragment>
          )}

      {/* <Divider style={{width: "100%"}}/> */}

      {claimResult === "ACCEPTED" &&
      diagnoses.some(
        (diagnosis) => diagnosis && diagnosis.found && diagnosis.found === true
      ) === false
        ? ""
        : diagnoses &&
          diagnoses.length > 0 && (
            <React.Fragment>
              <Grid container>
                <Grid item style={{ padding: "15px" }}>
                  <Typography variant="button">
                    {(index = index + 1)}. Diagnoses
                  </Typography>
                </Grid>
              </Grid>
              <Divider style={{ width: "100%" }} />
              <DiagnosisDetail
                pIndex={pIndex}
                diagnoses={diagnoses}
                selected={selected}
                onSelect={onSelect}
                currentProcedureCode={currentProcedureCode}
                handlePopupSubmit={handlePopupSubmit}
                viewError={viewError}
                setViewError={setViewError}
                claimResult={claimResult}
              />
            </React.Fragment>
          )}
      {claimResult === "ACCEPTED" &&
      evidenceKeywords.some(
        (evidence) => evidence && evidence.found && evidence.found === true
      ) === false
        ? ""
        : evidenceKeywords &&
          evidenceKeywords.length > 0 && (
            <React.Fragment>
              <Grid container>
                <Grid item style={{ padding: "15px" }}>
                  <Typography variant="button">
                    {(index = index + 1)}. Evidences
                  </Typography>
                </Grid>
              </Grid>
              <Divider style={{ width: "100%" }} />
              <EvidenceKeywordsDetail
                pIndex={pIndex}
                evidenceKeywords={evidenceKeywords}
                selected={selected}
                onSelect={onSelect}
                currentProcedureCode={currentProcedureCode}
                handlePopupSubmit={handlePopupSubmit}
                viewError={viewError}
                setViewError={setViewError}
                claimResult={claimResult}
              />
            </React.Fragment>
          )}
      {claimResult === "ACCEPTED" &&
      clinicalAttributeKeywords.some(
        (clinicalAttr) =>
          clinicalAttr && clinicalAttr.found && clinicalAttr.found === true
      ) === false
        ? ""
        : clinicalAttributeKeywords &&
          clinicalAttributeKeywords.length > 0 && (
            <React.Fragment>
              <Grid container>
                <Grid item style={{ padding: "15px" }}>
                  <Typography variant="button">
                    {(index = index + 1)}. Clinical Attributes
                  </Typography>
                </Grid>
              </Grid>
              <Divider style={{ width: "100%" }} />
              <ClinicalAttributeKeywordsDetail
                pIndex={pIndex}
                clinicalAttributeKeywords={clinicalAttributeKeywords}
                selected={selected}
                onSelect={onSelect}
                currentProcedureCode={currentProcedureCode}
                handlePopupSubmit={handlePopupSubmit}
                viewError={viewError}
                setViewError={setViewError}
                claimResult={claimResult}
              />
            </React.Fragment>
          )}

      {claimResult === "ACCEPTED" &&
      documents.some(
        (document) => document && document.found && document.found === true
      ) === false
        ? ""
        : documents &&
          documents.length > 0 && (
            <React.Fragment>
              <Grid container>
                <Grid item style={{ padding: "15px" }}>
                  <Typography variant="button">
                    {(index = index + 1)}. Documents
                  </Typography>
                </Grid>
              </Grid>
              <Divider style={{ width: "100%" }} />
              <DocumentsDetail
                pIndex={pIndex}
                documents={documents}
                selected={selected}
                onSelect={onSelect}
                currentProcedureCode={currentProcedureCode}
                handlePopupSubmit={handlePopupSubmit}
                viewError={viewError}
                setViewError={setViewError}
                claimResult={claimResult}
              />
            </React.Fragment>
          )}

      {claimResult === "ACCEPTED" &&
      tissues.some(
        (tissue) => tissue && tissue.found && tissue.found === true
      ) === false
        ? ""
        : tissues &&
          tissues.length > 0 && (
            <React.Fragment>
              <Grid container>
                <Grid item style={{ padding: "15px" }}>
                  <Typography variant="button">
                    {(index = index + 1)}. Tissues
                  </Typography>
                </Grid>
              </Grid>
              <Divider style={{ width: "100%" }} />
              <TissuesDetail
                pIndex={pIndex}
                tissues={tissues}
                selected={selected}
                onSelect={onSelect}
                currentProcedureCode={currentProcedureCode}
                handlePopupSubmit={handlePopupSubmit}
                viewError={viewError}
                setViewError={setViewError}
                claimResult={claimResult}
              />
            </React.Fragment>
          )}

      {claimResult === "ACCEPTED" &&
      drugs.some((drug) => drug && drug.found && drug.found === true) === false
        ? ""
        : drugs &&
          drugs.length > 0 && (
            <React.Fragment>
              <Grid container>
                <Grid item style={{ padding: "15px" }}>
                  <Typography variant="button">
                    {(index = index + 1)}. Drugs
                  </Typography>
                </Grid>
              </Grid>
              <Divider style={{ width: "100%" }} />
              <DrugsDetail
                pIndex={pIndex}
                drugs={drugs}
                selected={selected}
                onSelect={onSelect}
                currentProcedureCode={currentProcedureCode}
                handlePopupSubmit={handlePopupSubmit}
                viewError={viewError}
                setViewError={setViewError}
                claimResult={claimResult}
              />
            </React.Fragment>
          )}
    </Paper>
  );
}

function ErrorIconDisplay(props) {
  const { setViewError, moduleErrorData, moduleSelectedMenuItem, id, index } =
    props;
  const [errorExists, setErrorExists] = React.useState(false);
  const [selectedError, setSelectedError] = React.useState({});
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const [currentError, setCurrentError] = React.useState({});
  const indexStyle = Style();

  useEffect(() => {
    findErrorExists();
  }, [moduleErrorData, moduleSelectedMenuItem]);

  const handleErrorIconClick = (data) => {
    cacheDispatch({ type: "SET_SELECTED_ERROR_DATA", payload: data });
    setViewError(true);
  };

  const findErrorExists = () => {
    const isError =
      moduleErrorData &&
      moduleErrorData.filter(
        (mErrorData) => Number(mErrorData.keyword) === Number(index)
      );
    const header =
      isError.length > 0
        ? moduleSelectedMenuItem.find(
            (selItem) => selItem.id === isError[0].category
          )
        : {};
    setCurrentError(isError[0]);
    setSelectedError(header);
    isError.length > 0 ? setErrorExists(true) : setErrorExists(false);
  };

  return (
    <Fragment>
      {errorExists === true && (
        <Grid item>
          {selectedError && selectedError.color && currentError && (
            <IconButton
              id={id}
              edge="end"
              aria-label="Error"
              onClick={() => handleErrorIconClick(currentError)}
            >
              <Avatar
                className={indexStyle.small}
                style={{
                  width: "24px",
                  height: "24px",
                  fontSize: "10px",
                  fontWeight: "900",
                  backgroundColor: `${
                    selectedError && selectedError.color
                      ? selectedError.color
                      : ""
                  }`,
                  color: "black",
                }}
              >
                {selectedError && selectedError.iconText
                  ? selectedError.iconText
                  : ""}
              </Avatar>
            </IconButton>
          )}
        </Grid>
      )}
      {
        <Fragment>
          {errorExists === false && (
            <Grid item>
              <IconButton
                id={id}
                edge="end"
                aria-label="Error"
                onClick={() => setViewError(false)}
              >
                <ErrorIcon className={indexStyle.small} />
              </IconButton>
            </Grid>
          )}
        </Fragment>
      }
    </Fragment>
  );
}

function DiagnosisDetail({
  pIndex,
  diagnoses,
  selected,
  onSelect,
  currentProcedureCode,
  handlePopupSubmit,
  viewError,
  setViewError,
  claimResult,
}) {
  const { errorMenuList = [], claimsErrorData = {} } =
    React.useContext(CacheStateContext);
  const [diagnosesErrorData, setDiagnosesErrorData] = React.useState([]);
  const [selectedDiagnosesMenuItem, setSelectedDiagnosesMenuItem] =
    React.useState([]);

  useEffect(() => {
    if (Object.keys(claimsErrorData).length <= 0) return;
    if (
      claimsErrorData &&
      currentProcedureCode &&
      claimsErrorData.annotation &&
      claimsErrorData.annotation[currentProcedureCode] &&
      claimsErrorData.annotation[currentProcedureCode][`diagnoses`]
    ) {
      setDiagnosesErrorData(
        claimsErrorData.annotation[currentProcedureCode][`diagnoses`]
      );
    }
  }, [claimsErrorData, currentProcedureCode]);

  useEffect(() => {
    if (errorMenuList.length <= 0) return;

    let sData = [];
    if (diagnosesErrorData.length <= 0) {
      setSelectedDiagnosesMenuItem(sData);
    } else {
      diagnosesErrorData.map((edata) => {
        const filteredResult = errorMenuList.filter(
          (errData) => errData.id === edata.category
        );
        return (sData = [...sData, ...filteredResult]);
      });

      setSelectedDiagnosesMenuItem(sData);
    }
  }, [diagnosesErrorData, errorMenuList]);

  return (
    <>
      <LeftKeyWordMenuItemDisplay
        entityName="diagnoses"
        menuItems={diagnoses}
        pIndex={pIndex}
        selected={selected}
        onSelect={onSelect}
        moduleErrorData={diagnosesErrorData}
        handlePopupSubmit={handlePopupSubmit}
        moduleSelectedMenuItem={selectedDiagnosesMenuItem}
        viewError={viewError}
        currentProcedureCode={currentProcedureCode}
        setViewError={setViewError}
        claimResult={claimResult}
      />
    </>
  );
}

function EvidenceKeywordsDetail({
  pIndex,
  evidenceKeywords,
  selected,
  onSelect,
  currentProcedureCode,
  handlePopupSubmit,
  viewError,
  setViewError,
  claimResult,
}) {
  const { errorMenuList = [], claimsErrorData = {} } =
    React.useContext(CacheStateContext);
  const [evidenceErrorData, setEvidenceErrorData] = React.useState([]);
  const [selectedEvidenceMenuItem, setSelectedEvidenceMenuItem] =
    React.useState([]);

  useEffect(() => {
    if (Object.keys(claimsErrorData).length <= 0) return;
    if (
      claimsErrorData &&
      currentProcedureCode &&
      claimsErrorData.annotation &&
      claimsErrorData.annotation[currentProcedureCode] &&
      claimsErrorData.annotation[currentProcedureCode][`evidence`]
    ) {
      setEvidenceErrorData(
        claimsErrorData.annotation[currentProcedureCode][`evidence`]
      );
    }
  }, [claimsErrorData, currentProcedureCode]);

  useEffect(() => {
    if (errorMenuList.length <= 0) return;

    let sData = [];
    if (evidenceErrorData.length <= 0) {
      setSelectedEvidenceMenuItem(sData);
    } else {
      evidenceErrorData.map((edata) => {
        const filteredResult = errorMenuList.filter(
          (errData) => errData.id === edata.category
        );

        return (sData = [...sData, ...filteredResult]);
      });

      setSelectedEvidenceMenuItem(sData);
    }
  }, [evidenceErrorData, errorMenuList]);

  return (
    <>
      <LeftKeyWordMenuItemDisplay
        entityName="evidence"
        menuItems={evidenceKeywords}
        pIndex={pIndex}
        selected={selected}
        onSelect={onSelect}
        moduleErrorData={evidenceErrorData}
        handlePopupSubmit={handlePopupSubmit}
        moduleSelectedMenuItem={selectedEvidenceMenuItem}
        viewError={viewError}
        currentProcedureCode={currentProcedureCode}
        setViewError={setViewError}
        claimResult={claimResult}
      />
    </>
  );
}

function ClinicalAttributeKeywordsDetail({
  pIndex,
  clinicalAttributeKeywords,
  selected,
  onSelect,
  currentProcedureCode,
  handlePopupSubmit,
  viewError,
  setViewError,
  claimResult,
}) {
  const { errorMenuList = [], claimsErrorData = {} } =
    React.useContext(CacheStateContext);
  const [clinicalAttributeErrorData, setClinicalAttributeErrorData] =
    React.useState([]);
  const [
    selectedClinicalAttributeMenuItem,
    setSelectedClinicalAttributeMenuItem,
  ] = React.useState([]);

  useEffect(() => {
    if (Object.keys(claimsErrorData).length <= 0) return;
    if (
      claimsErrorData &&
      currentProcedureCode &&
      claimsErrorData.annotation &&
      claimsErrorData.annotation[currentProcedureCode] &&
      claimsErrorData.annotation[currentProcedureCode][`clinicalAttribute`]
    ) {
      setClinicalAttributeErrorData(
        claimsErrorData.annotation[currentProcedureCode][`clinicalAttribute`]
      );
    }
  }, [claimsErrorData, currentProcedureCode]);

  useEffect(() => {
    if (errorMenuList.length <= 0) return;

    let sData = [];
    if (clinicalAttributeErrorData.length <= 0) {
      setSelectedClinicalAttributeMenuItem(sData);
    } else {
      clinicalAttributeErrorData.map((edata) => {
        const filteredResult = errorMenuList.filter(
          (errData) => errData.id === edata.category
        );

        return (sData = [...sData, ...filteredResult]);
      });

      setSelectedClinicalAttributeMenuItem(sData);
    }
  }, [clinicalAttributeErrorData, errorMenuList]);

  return (
    <>
      <LeftKeyWordMenuItemDisplay
        entityName="clinicalAttribute"
        menuItems={clinicalAttributeKeywords}
        pIndex={pIndex}
        selected={selected}
        onSelect={onSelect}
        moduleErrorData={clinicalAttributeErrorData}
        handlePopupSubmit={handlePopupSubmit}
        moduleSelectedMenuItem={selectedClinicalAttributeMenuItem}
        viewError={viewError}
        currentProcedureCode={currentProcedureCode}
        setViewError={setViewError}
        claimResult={claimResult}
      />
    </>
  );
}

function DocumentsDetail({
  pIndex,
  documents,
  selected,
  onSelect,
  currentProcedureCode,
  handlePopupSubmit,
  viewError,
  setViewError,
  claimResult,
}) {
  const { errorMenuList = [], claimsErrorData = {} } =
    React.useContext(CacheStateContext);
  const [documentErrorData, setDocumentErrorData] = React.useState([]);
  const [selectedDocumentMenuItem, setSelectedDocumentMenuItem] =
    React.useState([]);

  useEffect(() => {
    if (Object.keys(claimsErrorData).length <= 0) return;
    if (
      claimsErrorData &&
      currentProcedureCode &&
      claimsErrorData.annotation &&
      claimsErrorData.annotation[currentProcedureCode] &&
      claimsErrorData.annotation[currentProcedureCode][`document`]
    ) {
      setDocumentErrorData(
        claimsErrorData.annotation[currentProcedureCode][`document`]
      );
    }
  }, [claimsErrorData, currentProcedureCode]);

  useEffect(() => {
    if (errorMenuList.length <= 0) return;

    let sData = [];
    if (documentErrorData.length <= 0) {
      setSelectedDocumentMenuItem(sData);
    } else {
      documentErrorData.map((edata) => {
        const filteredResult = errorMenuList.filter(
          (errData) => errData.id === edata.category
        );

        return (sData = [...sData, ...filteredResult]);
      });

      setSelectedDocumentMenuItem(sData);
    }
  }, [documentErrorData, errorMenuList]);

  return (
    <>
      <LeftKeyWordMenuItemDisplay
        entityName="document"
        menuItems={documents}
        pIndex={pIndex}
        selected={selected}
        onSelect={onSelect}
        moduleErrorData={documentErrorData}
        handlePopupSubmit={handlePopupSubmit}
        moduleSelectedMenuItem={selectedDocumentMenuItem}
        viewError={viewError}
        currentProcedureCode={currentProcedureCode}
        setViewError={setViewError}
        claimResult={claimResult}
      />
    </>
  );
}

function TissuesDetail({
  pIndex,
  tissues,
  selected,
  onSelect,
  currentProcedureCode,
  handlePopupSubmit,
  viewError,
  setViewError,
  claimResult,
}) {
  const { errorMenuList = [], claimsErrorData = {} } =
    React.useContext(CacheStateContext);
  const [tissueErrorData, setTissueErrorData] = React.useState([]);
  const [selectedTissueMenuItem, setSelectedTissueMenuItem] = React.useState(
    []
  );

  useEffect(() => {
    if (Object.keys(claimsErrorData).length <= 0) return;
    if (
      claimsErrorData &&
      currentProcedureCode &&
      claimsErrorData.annotation &&
      claimsErrorData.annotation[currentProcedureCode] &&
      claimsErrorData.annotation[currentProcedureCode][`tissue`]
    ) {
      setTissueErrorData(
        claimsErrorData.annotation[currentProcedureCode][`tissue`]
      );
    }
  }, [claimsErrorData, currentProcedureCode]);

  useEffect(() => {
    if (errorMenuList.length <= 0) return;

    let sData = [];
    if (tissueErrorData.length <= 0) {
      setSelectedTissueMenuItem(sData);
    } else {
      tissueErrorData.map((edata) => {
        const filteredResult = errorMenuList.filter(
          (errData) => errData.id === edata.category
        );

        return (sData = [...sData, ...filteredResult]);
      });

      setSelectedTissueMenuItem(sData);
    }
  }, [tissueErrorData, errorMenuList]);

  return (
    <>
      <LeftKeyWordMenuItemDisplay
        entityName="tissue"
        menuItems={tissues}
        pIndex={pIndex}
        selected={selected}
        onSelect={onSelect}
        moduleErrorData={tissueErrorData}
        handlePopupSubmit={handlePopupSubmit}
        moduleSelectedMenuItem={selectedTissueMenuItem}
        viewError={viewError}
        currentProcedureCode={currentProcedureCode}
        setViewError={setViewError}
        claimResult={claimResult}
      />
    </>
  );
}

function DrugsDetail({
  pIndex,
  drugs,
  selected,
  onSelect,
  currentProcedureCode,
  handlePopupSubmit,
  viewError,
  setViewError,
  claimResult,
}) {
  const { errorMenuList = [], claimsErrorData = {} } =
    React.useContext(CacheStateContext);
  const [drugErrorData, setDrugErrorData] = React.useState([]);
  const [selectedDrugMenuItem, setSelectedDrugMenuItem] = React.useState([]);

  useEffect(() => {
    if (Object.keys(claimsErrorData).length <= 0) return;
    if (
      claimsErrorData &&
      currentProcedureCode &&
      claimsErrorData.annotation &&
      claimsErrorData.annotation[currentProcedureCode] &&
      claimsErrorData.annotation[currentProcedureCode][`drug`]
    ) {
      setDrugErrorData(
        claimsErrorData.annotation[currentProcedureCode][`drug`]
      );
    }
  }, [claimsErrorData, currentProcedureCode]);

  useEffect(() => {
    if (errorMenuList.length <= 0) return;

    let sData = [];
    if (drugErrorData.length <= 0) {
      setSelectedDrugMenuItem(sData);
    } else {
      drugErrorData.map((edata) => {
        const filteredResult = errorMenuList.filter(
          (errData) => errData.id === edata.category
        );

        sData = [...sData, ...filteredResult];
        return sData;
      });

      setSelectedDrugMenuItem(sData);
    }
  }, [drugErrorData, errorMenuList]);

  return (
    <>
      <LeftKeyWordMenuItemDisplay
        entityName="drug"
        menuItems={drugs}
        pIndex={pIndex}
        selected={selected}
        onSelect={onSelect}
        moduleErrorData={drugErrorData}
        handlePopupSubmit={handlePopupSubmit}
        moduleSelectedMenuItem={selectedDrugMenuItem}
        viewError={viewError}
        currentProcedureCode={currentProcedureCode}
        setViewError={setViewError}
        claimResult={claimResult}
      />
    </>
  );
}

function AccordionDisplay({
  id,
  row,
  rowColor,
  selected,
  onSelect,
  defaultExpanded,
  children,
}) {
  const classes = useStyles();

  const [expanded, setExpanded] = useState(defaultExpanded);

  const pCodeName =
    row && row.procedureCodeName
      ? row.procedureCodeName.length <= 17
        ? row.procedureCodeName
        : `${row.procedureCodeName.slice(0, 15)}...`
      : "";

  const LightTooltip = withStyles((theme) => ({
    tooltip: {
      backgroundColor: theme.palette.common.white,
      color: "rgba(0, 0, 0, 0.87)",
      boxShadow: theme.shadows[1],
      fontSize: 14,
      lineHeight: "1.6",
      padding: 20,
      textAlign: "justify",
    },
  }))(Tooltip);

  function handleAccordionClick(id, row) {
    setExpanded((expanded) => (expanded !== id ? id : ""));
    onSelect && onSelect(id, row);
  }

  return (
    <>
      <Accordion
        expanded={expanded === id}
        onChange={() => handleAccordionClick(id, row)}
        className={classes.accordion}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          className={`${classes.diagnosisSummary} ${
            selected ? classes.selectedRow : undefined
          }`}
        >
          <LightTooltip
            title={`${
              row.procedureCodeName.length > 20 ? row.procedureCodeName : ""
            }`}
            placement="right"
          >
            <Typography className={classes[rowColor]}>{`${row.name} ${
              pCodeName.length > 0 ? `(${pCodeName})` : ""
            }`}</Typography>
          </LightTooltip>
        </AccordionSummary>
        <Divider style={{ width: "100%" }} />
        <AccordionDetails className={classes.diagnosisDetail}>
          {children}
        </AccordionDetails>
      </Accordion>
    </>
  );
}

function ListDisplay({ data, isSelected, onClick }) {
  const classes = useStyles();

  return (
    <ListItem
      className={classes.inferenceRow}
      button
      selected={isSelected}
      onClick={onClick}
    >
      {data}
    </ListItem>
  );
}

function AdjudicationDetail({ result, reasons }) {
  const resultText =
    result === "ACCEPTED"
      ? "PASS"
      : result === "REJECTED"
      ? "FAIL"
      : result === "QUERY"
      ? "FAIL"
      : "";

  return (
    <Grid container>
      <Grid item>
        <Typography
          variant="subtitle1"
          display="inline"
          style={{ marginRight: 5 }}
          gutterBottom
        >
          Verification Result:
        </Typography>
        <Typography
          variant="h6"
          color="textPrimary"
          display="inline"
          gutterBottom
        >
          {resultText}

          {/*(result === "ACCEPTED")
                        ? result
                        : result + " - " + reasons ?.join(", ")
                    */}
        </Typography>

        <Typography variant="body2" gutterBottom>
          {result === "QUERY" && " -Required documents not found."}
        </Typography>
      </Grid>
    </Grid>
  );
}

function RulesDetail(props) {
  const {
    procedureCode,
    procedureCodeDetails,
    viewData,
    claim,
    buildAnnotationData,
    setCurrentPage,
    documentUrlType,
    isDocumentDeleted,
    setIsPdfOrImageView,
    inferenceIndex,
    setInferenceIndex,
    setDocumentUrl,
    claimId,
    setInference,
    claimResult,
  } = props;

  const classes = useStyles();
  const [openDialog, setOpenDialog] = React.useState(false);
  const [procedureCodeData, setProcedureCodeData] = React.useState({});

  useEffect(() => {
    const cData = procedureCodeDetails.find(
      (item) => item.procedure_code === procedureCode
    );
    setProcedureCodeData(cData);
  }, [procedureCodeDetails]);
  const handleViewRulesDialog = () => {
    setOpenDialog(true);
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
  };

  useEffect(() => {
    const res = rulesEvaluation();
  }, [viewData]);

  const rulesEvaluation = () => {
    if (
      viewData &&
      viewData.verificationResponse &&
      viewData.verificationResponse.booleanOperator
    ) {
      let evalRes = evaluateStatement(
        viewData.verificationResponse.booleanOperator,
        viewData.verificationResponse.statements
      );
      viewData.verificationResponse.conditionResult = evalRes;

      evaluateStatements(
        viewData.verificationResponse.booleanOperator,
        viewData.verificationResponse
      );
    }
    return viewData;
  };

  const evaluateStatement = (operator, statements) => {
    if (operator === "OR")
      return (
        statements &&
        statements.some((statement) =>
          statement.booleanOperator
            ? evaluateStatement(statement.booleanOperator, statement.statements)
            : statement.conditionResult
        )
      );
    if (operator === "AND")
      return (
        statements &&
        statements.every((statement) =>
          statement.booleanOperator
            ? evaluateStatement(statement.booleanOperator, statement.statements)
            : statement.conditionResult
        )
      );
  };

  const evaluateStatements = (operator, rootstatements) => {
    rootstatements &&
      rootstatements.statements &&
      rootstatements.statements.map((statement) => {
        if (statement && statement.statements) {
          let evalResult = evaluateStatement(
            statement.booleanOperator,
            statement.statements
          );
          statement.conditionResult = evalResult;
          evaluateStatements(statement.booleanOperator, statement);
        }
      });
  };

  return (
    <React.Fragment>
      <Grid item container direction="column">
        <Grid item container direction="row" justify="space-between">
          <Grid item xs={12} style={{ paddingBottom: 10 }}>
            <SmallLightTooltip
              title={`${
                procedureCodeData &&
                procedureCodeData.name &&
                procedureCodeData.name.length > 19
                  ? procedureCodeData.name
                  : ""
              }`}
              placement="top"
            >
              <Typography
                variant="subtitle2"
                style={{
                  color: `${
                    viewData && viewData.adjudicationResult === "ACCEPTED"
                      ? green[500]
                      : red[500]
                  }`,
                }}
              >{`${procedureCode} ${
                procedureCodeData &&
                procedureCodeData.name &&
                procedureCodeData.name.length <= 20
                  ? ` (${procedureCodeData.name})`
                  : ` (${
                      procedureCodeData &&
                      procedureCodeData.name &&
                      procedureCodeData.name.slice(0, 20)
                    })...`
              }`}</Typography>
            </SmallLightTooltip>
          </Grid>
          <Grid item xs={12} style={{ marginBottom: 10 }}>
            <Divider />
          </Grid>

          <Grid item>
            <Typography variant="subtitle2" style={{ verticalAlign: "center" }}>
              Rule Logic
            </Typography>
          </Grid>
          <Grid item>
            <IconButton
              size="small"
              edge="end"
              aria-label="Error"
              onClick={() => handleViewRulesDialog()}
            >
              <InfoIcon
                fontSize="small"
                className={classes.iconHover}
                style={{
                  color: "#bfbfbf",
                }}
              />
            </IconButton>
          </Grid>
        </Grid>

        <Grid item>
          <List>
            <RulesView
              editData={[viewData]}
              field={"verificationResponse"}
              claim={claim}
              buildAnnotationData={buildAnnotationData}
              setCurrentPage={setCurrentPage}
              documentUrlType={documentUrlType}
              isDocumentDeleted={isDocumentDeleted}
              setIsPdfOrImageView={setIsPdfOrImageView}
              inferenceIndex={inferenceIndex}
              setInferenceIndex={setInferenceIndex}
              setDocumentUrl={setDocumentUrl}
              claimId={claim.id}
              setInference={setInference}
              claimResult={viewData && viewData.adjudicationResult}
            />
          </List>
        </Grid>
      </Grid>
      <FormDialog
        openDialog={openDialog}
        rulesField={"verificationResponse"}
        setOpenDialog={setOpenDialog}
        headerText={"Rules Configuration"}
        buttonText={["Close"]}
        viewDataInComponent={"rulesConfiguration"}
        viewItem={[viewData]}
        handleClick={handleDialogClose}
        fullWidth={true}
      />
    </React.Fragment>
  );
}

function PatientDetail({ patient, procedure }) {
  const classes = useStyles();

  return (
    <Grid item>
      {patient.name && (
        <Grid item className={classes.mb1}>
          <Typography
            variant="body2"
            gutterBottom
            display="inline"
            style={{ marginRight: 5 }}
          >
            Patient Name
          </Typography>
          <Typography variant="subtitle2" gutterBottom display="inline">
            {patient.name}
          </Typography>
        </Grid>
      )}
    </Grid>
  );
}

/*function DocDisplay (props) {
    const section = props.section;

    return (
        <React.Fragment>
        { claim[section].map((item) => {
            return (
                <ListItem key={item.doc_key}
                    button
                    data-item={item.id}
                    selected={item.id === inference.id}
                    onClick={handleInferenceClick}
                    key={id}
                >
                    <ListItemText primary={item.description} />
                </ListItem>
            );
        }) } 
        </React.Fragment>
    );
}*/

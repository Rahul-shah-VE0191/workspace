import React, { useEffect, useState } from "react";
import Button from "@material-ui/core/Button";
import {
  Grid,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@material-ui/core";
import Style from "../CustomComponents/style";
import FormTextField from "./FormTextField";
import { AccordionTextDisplay } from "../CustomComponents/OverrideListView";
import { AccordionTextDisplay as PatternTextDisplay } from "../CustomComponents/PatternOverrideListView";
import ViewMappings from "../../procedures/procedureMapping/ViewMappings";
import AddEditOneRule from "../../procedures/procedureMapping/AddEditOneRule";
import ListReorder from "../CustomComponents/ListReorder";
import FormMultiSelect from "./FormMultiSelect";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import ProcedureQuestions from "../../procedures/procedureMapping/ProcedureQuestions";
import { CacheStateContext } from "../../../context/cache-context";
import ProcedureOverride from "../../procedures/procedureMapping/ProcedureOverrideDialog";
import Timeline from "@mui/lab/Timeline";
import TimelineItem from "@mui/lab/TimelineItem";
import TimelineSeparator from "@mui/lab/TimelineSeparator";
import TimelineConnector from "@mui/lab/TimelineConnector";
import TimelineContent from "@mui/lab/TimelineContent";
import TimelineDot from "@mui/lab/TimelineDot";
import Moment from "moment";
import HistoryIcon from "@mui/icons-material/History";
import ArrowRightIcon from "@mui/icons-material/ArrowRight";
import FormAutocomplete from "./FormAutocomplete";

export default function FDialog(props) {
  const classes = Style();
  const [selectedData, setSelectedData] = useState([]);
  const [value, setValue] = React.useState();
  const [selectOverride, setSelectOverride] = useState("starhealth");
  const {
    displayText = "",
    headerText = "",
    buttonText = [],
    callOnClose = false,
    action = "",
    userInput = false,
    textFieldValue,
    setTextFieldValue,
    rulesField = "rules_configuration",
    viewDataInComponent = "",
    viewItem = {},
    showEditDelete = false,
    entityName,
  } = props;
  const { procedureQuestionOverride = [] } =
    React.useContext(CacheStateContext);
  const [open, setOpen] = React.useState(false);
  const [showHistoryComponent, setShowHistoryComponent] = React.useState("");
  const [openHistory, setOpenHistory] = useState(false);
  const [name, setName] = useState({});
  const [alias, setAlias] = useState("");
  const [writtenType, setWrittenType] = useState({});
  const [pageNumber, setPageNumber] = useState(0);
  const [pDFName, setPDFName] = useState(0);
  const [endPage, setEndPage] = useState(0);
  const [valueType, setValueType] = useState();
  const [testUnit, setTestUnit] = useState({});
  const [docName, setDocName] = useState({});
  const totalPages = sessionStorage.getItem("totalPages");
  const totalPDF = sessionStorage.getItem("totalPDF");
  const wriitenTypeList = [
    { id: "Printed", name: "Printed" },
    { id: "Hand Written", name: "Hand Written" },
  ];
  useEffect(() => {
    setOpen(props.openDialog);
  }, [props.openDialog]);

  useEffect(() => {
    props.editableData && props.editableData.name
      ? setName({ name: props.editableData.name })
      : setName({});

    props.editableData && props.editableData.alias
      ? setAlias(props.editableData.alias)
      : setAlias({});

    props.editableData && props.editableData.writtenType
      ? setWrittenType({ name: props.editableData.writtenType })
      : setWrittenType({});

    props.editableData &&
      props.editableData.pageNumber &&
      props.entityName !== "document" &&
      setPageNumber(props.editableData.pageNumber);

    props.editableData && props.editableData.pdfName
      ? setPDFName(props.editableData.pdfName)
      : setPDFName(0);

    props.entityName === "document" &&
      props.editableData &&
      props.editableData.pageNumber &&
      setPageNumber(props.editableData.pageNumber.split("-")[0]);

    props.entityName === "document" &&
      props.editableData &&
      props.editableData.pageNumber &&
      setEndPage(props.editableData.pageNumber.split("-")[1]);

    props.module === "clinicalAttribute" &&
    props.editableData &&
    props.editableData.valueType
      ? setValueType(props.editableData.valueType)
      : setValueType("");
    props.module === "clinicalAttribute" &&
    props.editableData &&
    props.editableData.testUnit
      ? setTestUnit({ name: props.editableData.testUnit })
      : setTestUnit({});
    props.module === "clinicalAttribute" &&
    props.editableData &&
    props.editableData.docName
      ? setDocName({ name: props.editableData.docName })
      : setDocName({});
  }, [props.editableData]);

  const handleClose = () => {
    setOpen(false);
    if (callOnClose === true) {
      props.handleClick();
    }
    props.setOpenDialog(false);
    props && props.setRuleView && props.setRuleView("");
  };
  const handlePosibleAnswerSubmit = () => {
    props.handleButtonClick(selectedData);
    handleClose();
  };
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  function a11yProps(index) {
    return {
      id: `full-width-tab-${index}`,
      "aria-controls": `full-width-tabpanel-${index}`,
    };
  }

  const handleButtonClick = (buttonType) => {
    if (
      buttonType.toLowerCase() === "close" ||
      buttonType.toLowerCase() === "cancel"
    ) {
      props.handleClick();
      setOpen(false);
    } else if (buttonType.toLowerCase() === "save") {
      viewDataInComponent === "possibleAnswer"
        ? handlePosibleAnswerSubmit()
        : props.handleButtonClick(props.fieldData);
    } else if (buttonType === "Edit only Procedure") {
      props.editOnlyProcedure();
    } else if (buttonType === "Edit other than Procedure") {
      props.handleNotProcedure();
    } else if (
      buttonType.toLowerCase() === "yes" ||
      buttonType.toLowerCase() === "create batch"
    ) {
      props.handleButtonClick(action);
    } else if (buttonType.toLowerCase() === "no") {
      props.setSubmitProtocol(true);
    } else if (buttonType === "Update Changes") {
      pageNumber !== "" &&
      pDFName !== "" &&
      endPage !== "" &&
      parseInt(pDFName) <= totalPDF &&
      parseInt(pageNumber) <= totalPages
        ? handleUpdate()
        : parseInt(pDFName) >= totalPDF || parseInt(pageNumber) >= totalPages
        ? alert(
            "Enter page/pdf number within limit of total no of pages/total no of PDFs"
          )
        : alert("Page/PDF number is mandatory ");
    }
  };

  const handleEdit = (e) => {
    props.setOpenDialog(false);
    props.handleEdit(e, viewItem);
  };

  const handleDelete = (e) => {
    props.setOpenDialog(false);
    props.handleDelete(e, viewItem.id);
  };
  const handleItemsSelect = (items) => {
    setSelectedData({ ...selectedData, ...items });
  };

  const handleUpdate = () => {
    const data =
      props.entityName === "document"
        ? {
            name: name !== null ? name.name : "",
            writtenType: writtenType !== null ? writtenType.name : "",
            pageNumber: `${pageNumber}- ${endPage}`,
            pdfName: pDFName,
          }
        : props.entityName === "clinical_attribute"
        ? {
            name: name !== null ? name.name : "",
            alias: alias !== null ? alias : "",
            writtenType: writtenType !== null ? writtenType.name : "",
            pageNumber: pageNumber,
            pdfName: pDFName,
            valueType: valueType,
            testUnit: testUnit !== null ? testUnit.name : "",
            docName: docName !== null ? docName.name : "",
          }
        : {
            name: name !== null ? name.name : "",
            alias: alias !== null ? alias : "",
            writtenType: writtenType !== null ? writtenType.name : "",
            pageNumber: pageNumber,
            pdfName: pDFName,
          };
    props.handleButtonClick(data);
    handleClose();
  };
  return (
    <Grid container>
      <Dialog
        open={open}
        onClose={handleClose}
        className={classes.dialogContainer}
        fullWidth={props.fullWidth || false}
        maxWidth={props.fullWidth ? "md" : false}
      >
        {headerText.length > 0 && (
          <React.Fragment>
            <DialogTitle
              disableTypography
              id="alert-dialog-title"
              className={classes.dialogHeader}
            >
              <Grid item xs={12} container justify="space-between">
                <Grid item>
                  <Typography variant="h6">{headerText}</Typography>
                </Grid>
                {viewDataInComponent === "questionInfo" && (
                  <Grid onClick={() => setOpenHistory(true)}>
                    <HistoryIcon />
                  </Grid>
                )}
                {showEditDelete && (
                  <Grid item>
                    <Typography
                      display="inline"
                      variant="body2"
                      onClick={(e) => handleEdit(e)}
                      className={classes.linkText}
                      style={{ marginRight: 10 }}
                    >
                      Edit
                    </Typography>
                    <Typography
                      display="inline"
                      variant="body2"
                      onClick={handleDelete}
                      className={classes.linkText}
                      style={{ marginRight: 10 }}
                    >
                      Delete
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </DialogTitle>
            <Divider />
          </React.Fragment>
        )}
        <DialogContent>
          <Typography variant="body1">{displayText}</Typography>
          {userInput === true && (
            <FormTextField
              id="batchName"
              placeholder="Enter Batch Name"
              inputValue={textFieldValue}
              setInputValue={setTextFieldValue}
            />
          )}
          {viewDataInComponent === "DisplayListText" && (
            <ListReorder
              aliasAddEditList={props.dialogData}
              setAliasAddEditList={props.setDialogData}
              resetList={props.resetList}
              setResetList={props.setResetList}
              listHeader={props.listHeader}
              fieldName={props.fieldName}
              type={props.type}
              disabled={false}
              //focusFieldId={props.focusFieldId}
              // aliasError={props.aliasError}
            />
          )}
          {viewDataInComponent === "rulesConfiguration" && (
            <ViewMappings editData={viewItem} field={rulesField} />
          )}
          {viewDataInComponent === "viewEditRule" && (
            <AddEditOneRule
              ruleInfo={props.dialogData}
              handleCloseDialog={handleClose}
              claimId={props.claimId}
              ruleView={props.ruleView || false}
            />
          )}
          {viewDataInComponent === "documentOverride" && (
            <AccordionTextDisplay
              accordionItem={viewItem}
              displayDivider={false}
            />
          )}
          {viewDataInComponent === "patternOverride" && (
            <PatternTextDisplay patternItem={viewItem} displayDivider={false} />
          )}
          {viewDataInComponent === "possibleAnswer" && (
            <Grid container style={{ width: 500, padding: 10 }}>
              {entityName === "procedures" && (
                <Grid item xs={10} style={{ margin: 10, paddingTop: 25 }}>
                  {props.procedureData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Procedure Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.procedureData}
                    />
                  ) : (
                    <Typography variant="body2">
                      For this selected procedure there is no procedure
                    </Typography>
                  )}
                </Grid>
              )}
              {entityName === "diagnosis" && (
                <Grid item xs={10} style={{ margin: 10, paddingTop: 25 }}>
                  {props.diagonsisData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Diagonsis Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.diagonsisData}
                    />
                  ) : (
                    <Typography variant="body2">
                      For this selected procedure there is no Diagnosis
                    </Typography>
                  )}
                </Grid>
              )}
              {entityName === "document" && (
                <Grid item xs={10} style={{ margin: 10, paddingTop: 25 }}>
                  {props.documentData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Document Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.documentData}
                    />
                  ) : (
                    <Typography variant="body2">
                      For this selected procedure there is no Document
                    </Typography>
                  )}
                </Grid>
              )}
              {entityName === "Clinical Attribute" && (
                <Grid item xs={10} style={{ margin: 10, paddingTop: 25 }}>
                  {props.clinicalAttributeData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Clinical Attributes Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.clinicalAttributeData}
                    />
                  ) : (
                    <Typography variant="body2">
                      For this selected procedure there is no clinical Attribute
                    </Typography>
                  )}
                </Grid>
              )}
              {entityName === "evidence" && (
                <Grid item xs={10} style={{ margin: 10, paddingTop: 25 }}>
                  {props.evidenceData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Evidence Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.evidenceData}
                    />
                  ) : (
                    <Typography variant="body2" style={{ padding: 10 }}>
                      For this selected procedure there is no Evidence
                    </Typography>
                  )}
                </Grid>
              )}
              {entityName === "drug" && (
                <Grid item xs={10} style={{ margin: 10, paddingTop: 25 }}>
                  {props.drugData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Drug Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.drugData}
                    />
                  ) : (
                    <Typography variant="body2" style={{ padding: 10 }}>
                      For this selected procedure there is no Drug
                    </Typography>
                  )}
                </Grid>
              )}
              {entityName === "tissue" && (
                <Grid item xs={10} style={{ margin: 10, paddingTop: 25 }}>
                  {props.tissueData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Tissue Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.tissueData}
                    />
                  ) : (
                    <Typography variant="body2" style={{ padding: 10 }}>
                      For this selected procedure there is no Tissue
                    </Typography>
                  )}
                </Grid>
              )}
              {entityName === "other" && (
                <Grid
                  item
                  xs={10}
                  style={{
                    margin: 10,
                    paddingTop: 25,
                    display: "flex",
                    flexDirection: "column",
                    gap: 18,
                  }}
                >
                  <Tabs
                    value={value}
                    onChange={handleChange}
                    indicatorColor="secondary"
                    textColor="inherit"
                    scrollButtons="auto"
                    variant="fullWidth"
                    aria-label="full width tabs example"
                  >
                    <Tab label="Procedure" {...a11yProps(0)} />
                    <Tab label="Diagonsis" {...a11yProps(1)} />
                    <Tab label="Document" {...a11yProps(2)} />
                    <Tab label="Clinical Attributes" {...a11yProps(3)} />
                    <Tab label="Evidence" {...a11yProps(4)} />
                    <Tab label="Drug" {...a11yProps(5)} />
                    <Tab label="Tissue" {...a11yProps(6)} />
                  </Tabs>
                  {value === 0 && props.procedureData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Procedure Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.procedureData}
                    />
                  ) : (
                    value === 0 && (
                      <Typography variant="body2">
                        For this selected procedure there is no procedure
                      </Typography>
                    )
                  )}
                  {value === 1 && props.diagonsisData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Diagnosis Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.diagonsisData}
                    />
                  ) : (
                    value === 1 && (
                      <Typography variant="body2">
                        For this selected procedure there is no Diagnosis
                      </Typography>
                    )
                  )}
                  {value === 2 && props.documentData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Document Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.documentData}
                    />
                  ) : (
                    value === 2 && (
                      <Typography variant="body2">
                        For this selected procedure there is no Document
                      </Typography>
                    )
                  )}
                  {value === 3 && props.clinicalAttributeData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Clinical Attributes Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.clinicalAttributeData}
                    />
                  ) : (
                    value === 3 && (
                      <Typography variant="body2">
                        For this selected procedure there is no clinical
                        Attribute
                      </Typography>
                    )
                  )}
                  {value === 4 && props.evidenceData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Evidence Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.evidenceData}
                    />
                  ) : (
                    value === 4 && (
                      <Typography variant="body2" style={{ padding: 10 }}>
                        For this selected procedure there is no Evidence
                      </Typography>
                    )
                  )}
                  {value === 5 && props.drugData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Drug Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.drugData}
                    />
                  ) : (
                    value === 5 && (
                      <Typography variant="body2" style={{ padding: 10 }}>
                        For this selected procedure there is no Drug
                      </Typography>
                    )
                  )}
                  {value === 6 && props.tissueData.length !== 0 ? (
                    <FormMultiSelect
                      id="selectedData"
                      handleSelect={handleItemsSelect}
                      displayValue={"STRINGARRAY"}
                      placeholder="Choose Tissue Name"
                      selectionLimit={10}
                      manualOption={true}
                      size={"small"}
                      selectedData={setSelectedData}
                      optionsData={props.tissueData}
                    />
                  ) : (
                    value === 6 && (
                      <Typography variant="body2" style={{ padding: 10 }}>
                        For this selected procedure there is no Tissue
                      </Typography>
                    )
                  )}
                </Grid>
              )}
              {(entityName === undefined || entityName === null) && (
                <h6>Choose Entity Type </h6>
              )}
            </Grid>
          )}
          {viewDataInComponent === "enableOverride" && (
            <Grid container style={{ width: 700 }}>
              <Grid container direction="column">
                <Typography varient="body1">
                  <b>Select insurer for override</b>
                </Typography>
                <Grid style={{ display: "flex", margin: 15, gap: 10 }}>
                  <Grid
                    style={
                      selectOverride === "starhealth"
                        ? {
                            background: "rgba(42, 93, 180,0.7)",
                            border: "1px solid",
                            padding: 5,
                            color: "#fff",
                          }
                        : { border: "1px solid", padding: 5, cursor: "pointer" }
                    }
                  >
                    <Typography
                      varient="body1"
                      onClick={() => setSelectOverride("starhealth")}
                    >
                      Star Health
                    </Typography>
                  </Grid>
                  <Grid
                    style={
                      selectOverride === "maxbupa"
                        ? {
                            background: "rgba(42, 93, 180,0.7)",
                            border: "1px solid",
                            padding: 5,
                            color: "#fff",
                          }
                        : { border: "1px solid", padding: 5, cursor: "pointer" }
                    }
                  >
                    <Typography
                      onClick={() => setSelectOverride("maxbupa")}
                      varient="body1"
                    >
                      Niva Bupa
                    </Typography>
                  </Grid>
                  <Grid
                    style={
                      selectOverride === "ML"
                        ? {
                            background: "rgba(42, 93, 180,0.7)",
                            border: "1px solid",
                            padding: 5,
                            color: "#fff",
                          }
                        : { border: "1px solid", padding: 5, cursor: "pointer" }
                    }
                  >
                    <Typography
                      onClick={() => setSelectOverride("ML")}
                      varient="body1"
                    >
                      ML
                    </Typography>
                  </Grid>
                  <Grid
                    style={
                      selectOverride === "Bajaj"
                        ? {
                            background: "rgba(42, 93, 180,0.7)",
                            border: "1px solid",
                            padding: 5,
                            color: "#fff",
                          }
                        : { border: "1px solid", padding: 5, cursor: "pointer" }
                    }
                  >
                    <Typography
                      onClick={() => setSelectOverride("bajaj")}
                      varient="body1"
                    >
                      ML
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>
              <ProcedureQuestions
                overrideData={procedureQuestionOverride}
                override={true}
                getProcedureId={props.getProcedureId}
                selectInsurer={selectOverride}
              />
            </Grid>
          )}
          {viewDataInComponent === "changeOtherCaseType" && (
            <ProcedureOverride
              setCloseDialog={props.setOpenDialog}
              selectedInsurerValue={props.getInsurer}
              createPreAuth={false}
              selectedPreAuthItems={props.selectedItems}
              PreAuthconfiguration={props.otherCaseTypeConfiguration}
              overrideProcedure={props.procedure}
              caseType={props.caseType}
              type={"other"}
              protocolId={props.protocolId}
              setSubmitProtocol={props.setSubmitProtocol}
              modification_history={props?.modification_history}
            />
          )}
          {viewDataInComponent === "changePDF" && (
            <Grid>
              <h3>Click to change the PDF</h3>
              <Grid
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  flexDirection: "column",
                }}
              >
                {props.pdfData &&
                  props.pdfData.map((pdf) => (
                    <Grid
                      style={{
                        border: "1px solid",
                        padding: 10,
                        margin: 15,
                        cursor: "pointer",
                      }}
                      onClick={() => props.handleOnClick(pdf)}
                    >
                      <b>{pdf.displayText}</b>
                    </Grid>
                  ))}
              </Grid>
            </Grid>
          )}
          {viewDataInComponent === "questionInfo" && (
            <Grid
              style={{
                display: "flex",
                flexDirection: "column",
                padding: 10,
                margin: 5,
                justifyContent: "space-evenly",
              }}
            >
              <Grid
                style={{ display: "flex", justifyContent: "space-between" }}
              >
                <p>
                  <b>Question:</b>
                </p>
                <p>{props.data && props.data.question}</p>
              </Grid>
              <Grid
                style={{ display: "flex", justifyContent: "space-between" }}
              >
                <p>
                  <b>Entity Type:</b>
                </p>
                <p>
                  {props.data &&
                    props.data.entityType.charAt(0).toUpperCase() +
                      props.data.entityType.slice(1)}
                </p>
              </Grid>
              <Grid
                style={{ display: "flex", justifyContent: "space-between" }}
              >
                <p>
                  <b>Question Type:</b>
                </p>
                <p>{props.data && props.data.questionType}</p>
              </Grid>
              <Grid
                style={{ display: "flex", justifyContent: "space-between" }}
              >
                <p>
                  <b>Procedure:</b>
                </p>
                <p>{props.data && props.data.procedure_name}</p>
              </Grid>
              <Grid
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <p>
                  {" "}
                  <b>Possible Answer:</b>
                </p>
                <ol>
                  {props.data &&
                    props.data.answer &&
                    props.data.answer.map((ans) => <li>{ans}</li>)}
                </ol>
              </Grid>
            </Grid>
          )}
          {viewDataInComponent === "ppHistory" && (
            <Grid>
              <Timeline>
                <TimelineItem>
                  <TimelineSeparator>
                    <TimelineDot color="success" />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    {props.data &&
                    props.data.created_by &&
                    props.data.created_by !== null
                      ? `Created by ${props.data.created_by.replace(
                          /^\w/,
                          (c) => c.toUpperCase()
                        )} at ${Moment(props.data.created_at).format(
                          "h:mm:ss a,DD-MM-YYYY"
                        )}`
                      : "No Records for Creation Date"}
                  </TimelineContent>
                </TimelineItem>
                <TimelineItem>
                  <TimelineSeparator>
                    <TimelineDot color="success" />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    Modified Info :
                    {props.data &&
                    props.data.modification_history &&
                    props.data.modification_history.length !== 0 ? (
                      <ol>
                        {props.data.modification_history.map((item) => (
                          <li>{`Modified by ${item
                            .split("|")[0]
                            .replace(/^\w/, (c) =>
                              c.toUpperCase()
                            )} at ${Moment(item.split("|")[1]).format(
                            "h:mm:ss a, DD-MM-YYYY"
                          )}`}</li>
                        ))}
                      </ol>
                    ) : (
                      <li>No Records for Modified Date</li>
                    )}
                  </TimelineContent>
                </TimelineItem>
              </Timeline>
            </Grid>
          )}
          {viewDataInComponent === "claimHistory" && (
            <Grid
              container
              style={{ display: "flex", flexDirection: "column" }}
            >
              <Grid
                item
                style={{
                  background: "#FFBF00",
                  marginBottom: 10,
                  textAlign: "center",
                }}
              >
                <p>Development Inprogress (Data shown below are dummy )</p>
              </Grid>
              <Grid>
                <Table
                  style={{
                    width: "100%",
                    border: "1px solid #e0e0e0",
                  }}
                >
                  <TableBody>
                    <TableRow
                      style={{
                        width: "100%",
                        border: "1px solid #e0e0e0",
                      }}
                    >
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Typography
                          variant="body2"
                          style={{
                            padding: 10,
                            fontSize: 14,
                            fontWeight: 500,
                            opacity: "0.9",
                          }}
                        >
                          on 30/05/2023,9:50 Am
                        </Typography>
                      </TableCell>
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Grid
                          style={{ display: "flex" }}
                          onClick={() => setShowHistoryComponent("")}
                        >
                          <ArrowRightIcon />
                          <Typography
                            variant="body2"
                            style={{
                              padding: 10,
                              fontSize: 14,
                              fontWeight: 500,
                              opacity: "0.9",
                            }}
                          >
                            Claim came from VHI portal
                          </Typography>
                        </Grid>
                      </TableCell>
                    </TableRow>
                    <TableRow
                      style={{
                        width: "100%",
                        border: "1px solid #e0e0e0",
                      }}
                    >
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Typography
                          variant="body2"
                          style={{
                            padding: 10,
                            fontSize: 14,
                            fontWeight: 500,
                            opacity: "0.9",
                          }}
                        >
                          on 30/05/2023,9:50 Am
                        </Typography>
                      </TableCell>
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Grid>
                          <Grid
                            style={{ display: "flex" }}
                            onClick={() =>
                              setShowHistoryComponent("showAdjuct")
                            }
                          >
                            <ArrowRightIcon />
                            <Typography
                              variant="body2"
                              style={{
                                padding: 10,
                                fontSize: 14,
                                fontWeight: 500,
                                opacity: "0.9",
                              }}
                            >
                              It was adjudicated by vNeuron at 10:00 Am
                            </Typography>
                          </Grid>
                          {showHistoryComponent === "showAdjuct" && (
                            <Grid>
                              <b>vNeuron was able to answer:</b>
                              <Grid>
                                <Grid
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                  }}
                                >
                                  <Typography
                                    variant="body2"
                                    style={{
                                      padding: 10,
                                      fontSize: 14,
                                      fontWeight: 500,
                                      opacity: "0.9",
                                    }}
                                  >
                                    1) What was the procedure performed ?
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    style={{
                                      padding: 10,
                                      fontSize: 14,
                                      fontWeight: 500,
                                      opacity: "0.9",
                                    }}
                                  >
                                    Ans : PTCA
                                  </Typography>
                                </Grid>
                                <b>vNeuron result -</b>
                                <Typography
                                  variant="body2"
                                  style={{
                                    padding: 10,
                                    fontSize: 14,
                                    fontWeight: 500,
                                    opacity: "0.9",
                                  }}
                                >
                                  <b>Query -</b> Required information not found
                                </Typography>
                              </Grid>
                            </Grid>
                          )}
                        </Grid>
                      </TableCell>
                    </TableRow>
                    <TableRow
                      style={{
                        width: "100%",
                        border: "1px solid #e0e0e0",
                      }}
                    >
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Typography
                          variant="body2"
                          style={{
                            padding: 10,
                            fontSize: 14,
                            fontWeight: 500,
                            opacity: "0.9",
                          }}
                        >
                          on 30/05/2023,9:50 Am
                        </Typography>
                      </TableCell>
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Grid>
                          <Grid
                            style={{ display: "flex" }}
                            onClick={() =>
                              setShowHistoryComponent("unAnswered")
                            }
                          >
                            <ArrowRightIcon />
                            <Typography
                              variant="body2"
                              style={{
                                padding: 10,
                                fontSize: 14,
                                fontWeight: 500,
                                opacity: "0.9",
                              }}
                            >
                              Remaining unanswered questions were sent back to
                              VHI:
                            </Typography>
                          </Grid>
                          {showHistoryComponent === "unAnswered" && (
                            <Grid>
                              <Typography
                                variant="body2"
                                style={{
                                  padding: 10,
                                  fontSize: 14,
                                  fontWeight: 500,
                                  opacity: "0.9",
                                }}
                              >
                                1) Which documents were found ?
                              </Typography>
                              <Typography
                                variant="body2"
                                style={{
                                  padding: 10,
                                  fontSize: 14,
                                  fontWeight: 500,
                                  opacity: "0.9",
                                }}
                              >
                                2) Is age is greater than 10 ?
                              </Typography>
                            </Grid>
                          )}
                        </Grid>
                      </TableCell>
                    </TableRow>
                    <TableRow
                      style={{
                        width: "100%",
                        border: "1px solid #e0e0e0",
                      }}
                    >
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Typography
                          variant="body2"
                          style={{
                            padding: 10,
                            fontSize: 14,
                            fontWeight: 500,
                            opacity: "0.9",
                          }}
                        >
                          on 30/05/2023,9:50 Am
                        </Typography>
                      </TableCell>
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Grid>
                          <Grid
                            style={{ display: "flex" }}
                            onClick={() =>
                              setShowHistoryComponent("answerByHos")
                            }
                          >
                            <ArrowRightIcon />
                            <Typography
                              variant="body2"
                              style={{
                                padding: 10,
                                fontSize: 14,
                                fontWeight: 500,
                                opacity: "0.9",
                              }}
                            >
                              Answers were given by hospital users came through
                              VHI:
                            </Typography>
                          </Grid>
                          {showHistoryComponent === "answerByHos" && (
                            <Grid>
                              <b>vNeuron was able to answer:</b>
                              <Grid>
                                <Grid
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                  }}
                                >
                                  <Typography
                                    variant="body2"
                                    style={{
                                      padding: 10,
                                      fontSize: 14,
                                      fontWeight: 500,
                                      opacity: "0.9",
                                    }}
                                  >
                                    1) Which documents were found ?
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    style={{
                                      padding: 10,
                                      fontSize: 14,
                                      fontWeight: 500,
                                      opacity: "0.9",
                                    }}
                                  >
                                    Ans : CAG Report
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    style={{
                                      padding: 10,
                                      fontSize: 14,
                                      fontWeight: 500,
                                      opacity: "0.9",
                                    }}
                                  >
                                    2) Was stennis found in any artery ?
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    style={{
                                      padding: 10,
                                      fontSize: 14,
                                      fontWeight: 500,
                                      opacity: "0.9",
                                    }}
                                  >
                                    Ans : LCX - 90%
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    style={{
                                      padding: 10,
                                      fontSize: 14,
                                      fontWeight: 500,
                                      opacity: "0.9",
                                    }}
                                  >
                                    Their Answer : <b>Accept</b>
                                  </Typography>
                                </Grid>
                              </Grid>
                            </Grid>
                          )}
                        </Grid>
                      </TableCell>
                    </TableRow>
                    <TableRow
                      style={{
                        width: "100%",
                        border: "1px solid #e0e0e0",
                      }}
                    >
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Typography
                          variant="body2"
                          style={{
                            padding: 10,
                            fontSize: 14,
                            fontWeight: 500,
                            opacity: "0.9",
                          }}
                        >
                          on 30/05/2023,9:50 Am
                        </Typography>
                      </TableCell>
                      <TableCell
                        component="th"
                        scope="row"
                        style={{
                          width: "25%",
                          padding: 3,
                        }}
                        padding={"none"}
                      >
                        <Grid
                          style={{ display: "flex" }}
                          onClick={() => setShowHistoryComponent("")}
                        >
                          <ArrowRightIcon />
                          <Typography
                            variant="body2"
                            style={{
                              padding: 10,
                              fontSize: 14,
                              fontWeight: 500,
                              opacity: "0.9",
                            }}
                          >
                            vNeuron Updated Result - <b>Accept</b>
                          </Typography>
                        </Grid>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Grid>
            </Grid>
          )}
          {viewDataInComponent === "editAnnotationEntity" && (
            <Grid style={{ width: "500px" }}>
              <p>
                <b>Edit {props.entityName} </b>
              </p>
              <Grid
                style={{
                  paddingLeft: 15,
                  paddingRight: 15,
                  display: "flex",
                  flexDirection: "column",
                  flexWrap: "wrap",
                }}
              >
                {props.entityName !== "document" && (
                  <>
                    <Grid>
                      <b>Name</b>
                      <FormAutocomplete
                        manualOption={true}
                        id={props.entityName}
                        placeholder={`Edit ${props.entityName} name`}
                        optionList={props.optionList}
                        selectedValue={name}
                        setSelectedData={setName}
                        displayValue={"name"}
                        selectInsurer={"vitraya"}
                      />
                    </Grid>
                    <Grid>
                      <b>Alias</b>
                      <FormAutocomplete
                        module={props.module}
                        id={`${props.entityName}_alias`}
                        placeholder={`Edit ${props.entityName} alias`}
                        type="alias"
                        selectedValue={alias}
                        setSelectedData={setAlias}
                        name={name && name.name}
                      />
                    </Grid>
                  </>
                )}
                {props.entityName === "document" && (
                  <Grid>
                    <b>Name</b>
                    <FormAutocomplete
                      module="document"
                      id="document"
                      placeholder="Choose Document"
                      setSelectedData={setName}
                      displayValue={{ option1: "name" }}
                      selectInsurer={"vitraya"}
                      selectedValue={name}
                    />
                  </Grid>
                )}

                <Grid>
                  <b>Keyword Type:</b>
                  <FormAutocomplete
                    manualOption={true}
                    placeholder={"Choose Keyword Type"}
                    optionList={wriitenTypeList}
                    setSelectedData={setWrittenType}
                    displayValue={"name"}
                    selectInsurer={"vitraya"}
                    selectedValue={writtenType}
                  />
                </Grid>
                <Grid>
                  <b>Page Number </b>
                  <FormTextField
                    inputValue={pageNumber}
                    setInputValue={setPageNumber}
                    types="number"
                  />
                  {parseInt(pageNumber) > totalPages && (
                    <p style={{ color: "red" }}>
                      {" "}
                      Entered page number is more than the total no of pages
                    </p>
                  )}
                </Grid>
                {props.entityName === "document" && (
                  <Grid>
                    <b>End Page Number </b>
                    <FormTextField
                      inputValue={endPage}
                      setInputValue={setEndPage}
                      types="number"
                    />
                    {parseInt(endPage) > totalPages && (
                      <p style={{ color: "red" }}>
                        {" "}
                        Entered page number is more than the total no of pages
                      </p>
                    )}
                  </Grid>
                )}
                <Grid>
                  <b>PDF Number </b>
                  <FormTextField
                    inputValue={pDFName}
                    setInputValue={setPDFName}
                    types="number"
                  />
                  {parseInt(pDFName) > totalPDF && (
                    <p style={{ color: "red" }}>
                      {" "}
                      Entered page number is more than the total no of pages
                    </p>
                  )}
                </Grid>
                {props.module === "clinicalAttribute" && (
                  <>
                    <Grid>
                      <b>Value Type</b>
                      <FormTextField
                        inputValue={valueType}
                        setInputValue={setValueType}
                      />
                    </Grid>
                    <Grid>
                      <b>Test Unit</b>
                      <FormAutocomplete
                        id="testUnit"
                        displayValue="name"
                        placeholder="Choose Test Unit"
                        module={"clinicalUnit"}
                        selectInsurer={"vitraya"}
                        selectedValue={testUnit}
                        setSelectedData={setTestUnit}
                      />
                    </Grid>
                    <Grid>
                      <b>Dcument Name</b>
                      <FormAutocomplete
                        module="document"
                        id="document"
                        placeholder="Choose Document"
                        setSelectedData={setDocName}
                        displayValue={{ option1: "name" }}
                        selectInsurer={"vitraya"}
                        selectedValue={docName}
                      />
                    </Grid>
                  </>
                )}
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions style={{ padding: 20 }}>
          {buttonText.map((btn, i) => {
            return (
              <React.Fragment key={`dialog_${btn}_${i}`}>
                <Button
                  id={`${btn}_${i}`}
                  variant="contained"
                  onClick={() => handleButtonClick(btn)}
                  disabled={
                    btn.toLowerCase() === "create batch"
                      ? textFieldValue.length <= 0
                        ? true
                        : false
                      : false
                  }
                  color={
                    btn === "Yes" || btn === "Save" || btn === "Update Changes"
                      ? "primary"
                      : "default"
                  }
                >
                  {btn}
                </Button>
              </React.Fragment>
            );
          })}
        </DialogActions>
      </Dialog>
      <HistoryScreen
        open={openHistory}
        setOpen={setOpenHistory}
        data={props.data}
        viewDataInComponent={viewDataInComponent}
      />
    </Grid>
  );
}

export function HistoryScreen(props) {
  const { open, setOpen, viewDataInComponent } = props;
  const handleClose = () => {
    setOpen(false);
  };
  return (
    <Grid>
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth={true}
        maxWidth={"md"}
      >
        <DialogTitle>
          <Typography variant="h6">History</Typography>
        </DialogTitle>
        <DialogContent>
          <Grid>
            <Timeline>
              <TimelineItem>
                <TimelineSeparator>
                  <TimelineDot color="success" />
                  <TimelineConnector />
                </TimelineSeparator>
                <TimelineContent>
                  {viewDataInComponent === "questionInfo" &&
                  props.data.created_by &&
                  props.data &&
                  props.data.created_by !== null
                    ? `Created by ${props.data.created_by.replace(/^\w/, (c) =>
                        c.toUpperCase()
                      )} at ${Moment.utc(props.data.created_on)
                        .utcOffset("+05:30")
                        .format("h:mm:ss a,DD-MM-YYYY")}`
                    : "No Records for Creation Date"}
                </TimelineContent>
              </TimelineItem>
              <TimelineItem>
                <TimelineSeparator>
                  <TimelineDot color="success" />
                  <TimelineConnector />
                </TimelineSeparator>
                <TimelineContent>
                  Modified Info :
                  <br />
                  {viewDataInComponent === "questionInfo" &&
                  props.data &&
                  props.data.last_modified_by &&
                  props.data.last_modified_by !== null
                    ? `Last modified by ${props.data.last_modified_by.replace(
                        /^\w/,
                        (c) => c.toUpperCase()
                      )} at ${Moment.utc(props.data.last_modified_on)
                        .utcOffset("+05:30")
                        .format("h:mm:ss a, DD-MM-YYYY")}`
                    : `No Records for Modified Date`}
                  {/* {props.data && props.data.modification_history && props.data.modification_history.length !== 0 ? (
                      <ol>
                        {
                          props.data.modification_history.map( item =>(
                            <li>{`Modified by ${item.split('|')[0]} at ${Moment(item.split('|')[1]).format(
                              'h:mm:ss a, DD-MM-YYYY'
                            )}`}</li>
                          ))
                        }
                      </ol>
                    ): (
                    <li>No Records for Modified Date</li>
                    ) } */}
                </TimelineContent>
              </TimelineItem>
            </Timeline>
          </Grid>
        </DialogContent>
      </Dialog>
    </Grid>
  );
}

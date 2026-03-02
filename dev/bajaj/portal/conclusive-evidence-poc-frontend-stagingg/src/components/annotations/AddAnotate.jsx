import React, { useState, useEffect } from "react";
import { Divider, Grid } from "@material-ui/core";
import { Alert, Button, Typography } from "@mui/material";
import FormAutocomplete from "../atoms/FormComponents/FormAutocomplete";
import { AddCircleRounded, InfoOutlined } from "@material-ui/icons";
import { AuthContext } from "../../context/auth-context";
import useApiFetch from "../../hooks/useApiFetch";
import Moment from "moment";
import FormTextField from "../atoms/FormComponents/FormTextField";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import FormDialog from "../atoms/FormComponents/FormDialog";
import "../../index.css";

export default function AddAnotate(props) {
  const { setOpenAnnotaion, claimInfo, claim, setRuleView } = props;
  const totalPages = sessionStorage.getItem("totalPages");
  const [pageNumber, setPageNumber] = useState(0);
  const [pdfName, setPdfName] = useState("");
  const [exceptedResult, setExceptedResult] = useState("");
  const [editPDF, setEditPDF] = useState("");
  const [editPage, setEditPage] = useState("");
  const [procedure, setProcedure] = React.useState({});
  const [diagonsis, setDiagonsis] = React.useState({});
  const [document, setDocument] = useState({});
  const [evidence, setEvidence] = useState({});
  const [clinicalAttribute, setClinicalAttribute] = useState({});
  const [procedureName, setProcedureName] = useState({});
  const [clinicalAttributeNames, setClinicalAttributeNames] = useState([]);
  const [diagonsisNames, setDiagonsisNames] = useState([]);
  const [evidenceNames, setEvidenceNames] = useState([]);
  const [clear, setClear] = useState(false);
  const [selectedProcedureAlias, setSelectedProcedureAlias] = useState({});
  const [selectedDiagonsisAlias, setSelectedDiagonsisAlias] = useState({});
  const [selectedEvidenceAlias, setSelectedEvidenceAlias] = useState({});
  const [selectedClinicalAttributeAlias, setSelectedClinicalAttributeAlias] =
    useState({});
  const [selectedClinicalAttributeValue, setSelectedClinicalAttributeValue] =
    useState("");
  const [
    selectedClinicalAttributeTestUnit,
    setSelectedClinicalAttributeTestUnit,
  ] = useState({});
  const [
    selectedClinicalAttributeDocName,
    setSelectedClinicalAttributeDocName,
  ] = useState({});
  const [diagnosisList, setDiagnosisList] = useState([]);
  const [documentList, setDocumentList] = useState([]);
  const [evidenceList, setEvidenceList] = useState([]);
  const [clinicalAttributeList, setClinicalAttributeList] = useState([]);
  const [proWrittenType, setProWrittenType] = useState({});
  const [diaWrittenType, setDiaWrittenType] = useState({});
  const [docWrittenType, setDocWrittenType] = useState({});
  const [eviWrittenType, setEviWrittenType] = useState({});
  const [cliWrittenType, setCliWrittenType] = useState({});
  const [procedurePageNumber, setProcedurePageNumber] = useState(0);
  const [procedurePDFName, setProcedurePDFName] = useState(0);
  const [diagnosisPageNumber, setDiagnosisPageNumber] = useState(0);
  const [diagnosisPDFName, setDiagnosisPDFName] = useState(0);
  const [documentPageNumber, setDocumentPageNumber] = useState(0);
  const [documentEndNumber, setDocumentEndNumber] = useState("");
  const [documentPDFName, setDocumentPDFName] = useState(0);
  const [evidencePageNumber, setEvidencePageNumber] = useState(0);
  const [evidencePDFName, setEvidencePDFName] = useState(0);
  const [clinicalAttributtePageNumber, setClinicalAttributePageNumber] =
    useState(0);
  const [clinicalAttributtePDFName, setClinicalAttributtePDFName] =
    useState("");
  const auth = React.useContext(AuthContext);
  const apiFetch = useApiFetch();
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [remarks, setRemarks] = useState("");

  const exceptedNameList = [
    { id: "accept", name: "Accept" },
    { id: "reject", name: "Reject" },
    { id: "infoQuery", name: "Info Query" },
    { id: "docQuery", name: "Doc Query" },
    { id: "wrongProcedure", name: "Wrong Procedure" },
  ];
  const wriitenTypeList = [
    { id: "Printed", name: "Printed" },
    { id: "Hand Written", name: "Hand Written" },
  ];

  useEffect(() => {
    setInterval(() => {
      const page = sessionStorage.getItem("pdfPageNumber");
      if (page !== pageNumber) {
        setPageNumber(page);
      }
      const name = sessionStorage.getItem("documentName");
      if (name !== pdfName) {
        setPdfName(name);
      }
    }, [100]);
  }, []);

  useEffect(() => {
    if (claimInfo.length === 0) {
      return;
    }
    const diagName = [];
    const eviName = [];
    console.log(props.oldCases);
    if (props.oldCases === undefined || props.oldCases === false) {
      claimInfo.procedureRule.valuesToFind &&
        claimInfo.procedureRule.valuesToFind.length !== 0 &&
        setProcedureName(claimInfo.procedureRule.valuesToFind);
      claimInfo.diagnosisRule &&
        claimInfo.diagnosisRule.length !== 0 &&
        claimInfo.diagnosisRule.valuesToFind &&
        claimInfo.diagnosisRule.valuesToFind.map((item) => {
          diagName.push({ name: item.name });
        });
      getClinicalAttribute();
    } else {
      claimInfo.procedureRule.valuesToFind &&
        claimInfo.procedureRule.valuesToFind.length !== 0 &&
        setProcedureName(claimInfo?.procedureRule?.valuesToFind);
      claimInfo.diagnoses &&
        claimInfo.diagnoses.length !== 0 &&
        claimInfo.diagnoses.map((item) => {
          diagName.push({ name: item.standardName });
        });
    }
    claimInfo.evidence &&
      claimInfo.evidence.length !== 0 &&
      claimInfo.evidence.map((item) => {
        eviName.push({ name: item.standardName });
      });
    diagName.length !== 0 && setDiagonsisNames(diagName);
    eviName.length !== 0 && setEvidenceNames(eviName);
  }, [claimInfo]);

  useEffect(() => {
    procedure &&
      Object.keys(procedure).length !== 0 &&
      setProcedurePageNumber(pageNumber);
    procedure &&
      Object.keys(procedure).length !== 0 &&
      setProcedurePDFName(pdfName);
  }, [procedure]);
  useEffect(() => {
    diagonsis &&
      Object.keys(diagonsis).length !== 0 &&
      setDiagnosisPageNumber(pageNumber);
    diagonsis &&
      Object.keys(diagonsis).length !== 0 &&
      setDiagnosisPDFName(pdfName);
  }, [diagonsis]);
  useEffect(() => {
    document &&
      Object.keys(document).length !== 0 &&
      setDocumentPageNumber(pageNumber);
    document &&
      Object.keys(document).length !== 0 &&
      setDocumentPDFName(pdfName);
  }, [document]);
  useEffect(() => {
    evidence &&
      Object.keys(evidence).length !== 0 &&
      setEvidencePageNumber(pageNumber);
    evidence &&
      Object.keys(evidence).length !== 0 &&
      setEvidencePDFName(pdfName);
  }, [evidence]);
  useEffect(() => {
    clinicalAttribute &&
      Object.keys(clinicalAttribute).length !== 0 &&
      setClinicalAttributePageNumber(pageNumber);
    clinicalAttribute &&
      Object.keys(clinicalAttribute).length !== 0 &&
      setClinicalAttributtePDFName(pdfName);
  }, [clinicalAttribute]);
  const handleClose = () => {
    setOpenAnnotaion(false);
  };
  const handleExceptedResults = (value) => {
    if (!value) return;
    setExceptedResult(value.id);
  };
  const getClinicalAttribute = () => {
    const clinicalAttributeData = [];
    const finalArray = [];
    claimInfo &&
    claimInfo.clinicalTermsRule &&
    Object.keys(claimInfo.clinicalTermsRule).length !== 0 &&
    claimInfo.clinicalTermsRule.statements !== undefined
      ? claimInfo.clinicalTermsRule.statements.map((item) => {
          item.statements !== undefined
            ? item.statements.map((item) => {
                item.statements !== undefined
                  ? item.statements.map((item) => {
                      item.entityName === "clinicalattribute" &&
                        item.conditionFound !== undefined &&
                        item.entityName === "clinicalattribute" &&
                        Object.keys(item.conditionFound).map((items) => {
                          clinicalAttributeData.push(
                            ` ${item.conditionFound.standardName}`
                          );
                        });
                    })
                  : item.entityName === "clinicalattribute" &&
                    item.conditionFound !== undefined &&
                    item.entityName === "clinicalattribute" &&
                    Object.keys(item.conditionFound).map((items) => {
                      clinicalAttributeData.push(
                        ` ${item.conditionFound.standardName}`
                      );
                    });
              })
            : item.entityName === "clinicalattribute" &&
              item.conditionFound !== undefined &&
              item.entityName === "clinicalattribute" &&
              Object.keys(item.conditionFound).map((items) => {
                clinicalAttributeData.push(
                  ` ${item.conditionFound.standardName}`
                );
              });
        })
      : claimInfo["clinicalTermsRule"] !== null &&
        claimInfo["clinicalTermsRule"].entityName === "clinicalattribute" &&
        claimInfo["clinicalTermsRule"].conditionFound.length !== 0 &&
        Object.keys(claimInfo["clinicalTermsRule"].conditionFound).map(
          (items) => {
            clinicalAttributeData.push(
              ` ${claimInfo["clinicalTermsRule"].conditionFound.standardName}`
            );
          }
        );
    const finalData = [...new Set(clinicalAttributeData)];
    finalData.map((item) => {
      finalArray.push({ name: item });
    });
    console.log(finalArray);
    setClinicalAttributeNames(finalArray);
  };
  const handleAddOccrances = (value) => {
    switch (value) {
      case "diagnosis":
        setDiagnosisList([
          ...diagnosisList,
          {
            name: diagonsis.name,
            alias: selectedDiagonsisAlias,
            pageNumber: diagnosisPageNumber,
            pdfName: diagnosisPDFName,
            writtenType: diaWrittenType.id,
          },
        ]);
        setDiagonsis("");
        setDiagnosisPageNumber(pageNumber);
        setDiagnosisPDFName(pdfName);
        setDiaWrittenType("");
        break;
      case "document":
        setDocumentList([
          ...documentList,
          {
            name: document.name,
            pageNumber:
              documentEndNumber !== ""
                ? `${documentPageNumber} - ${documentEndNumber}`
                : `${documentPageNumber}`,
            pdfName: documentPDFName,
            writtenType: docWrittenType.id,
          },
        ]);
        setDocument("");
        setDocumentEndNumber("");
        setDocumentPageNumber(pageNumber);
        setDocumentPDFName(pdfName);
        setDocWrittenType("");
        break;
      case "evidence":
        setEvidenceList([
          ...evidenceList,
          {
            name: evidence.name,
            alias: selectedEvidenceAlias,
            pageNumber: evidencePageNumber,
            pdfName: evidencePDFName,
            writtenType: eviWrittenType.id,
          },
        ]);
        setEvidence("");
        setEvidencePageNumber(pageNumber);
        setEvidencePDFName(pdfName);
        setEviWrittenType("");
        break;
      case "clinicalAttribute":
        setClinicalAttributeList([
          ...clinicalAttributeList,
          {
            name: clinicalAttribute.name.replace(" ", ""),
            alias: selectedClinicalAttributeAlias,
            pageNumber: clinicalAttributtePageNumber,
            pdfName: clinicalAttributtePDFName,
            valueType: selectedClinicalAttributeValue,
            testUnit: selectedClinicalAttributeTestUnit.name,
            writtenType: cliWrittenType.id,
            docName: selectedClinicalAttributeDocName.name,
          },
        ]);
        setClinicalAttribute("");
        setClinicalAttributePageNumber(pageNumber);
        setClinicalAttributtePDFName(pdfName);
        setSelectedClinicalAttributeValue("");
        setCliWrittenType("");
        setSelectedClinicalAttributeDocName("");
        setSelectedClinicalAttributeTestUnit("");
        break;
      default:
        return;
    }
  };
  const handleCloseAlert = () => {
    setDone(false);
    setOpenAnnotaion(false);
    window.location.reload();
  };
  function handleSubmit() {
    const data = {
      annotated_on: Moment(new Date()).format("YYYY-MM-DDTHH:mm:ss.sssZ"),
      reference_claim_id: claim.referenceClaimId,
      claim_id: claim.id,
      procedure_code: props.procedureCode,
      procedure_name: claimInfo.name,
      username: auth.state.user,
      expected_result: exceptedResult,
      procedure_name1:
        Object.keys(procedure).length !== 0 ? procedure.name : "",
      procedure_alias_name1:
        Object.keys(selectedProcedureAlias).length !== 0
          ? selectedProcedureAlias
          : "",
      procedure_page_number1:
        Object.keys(procedure).length !== 0 ? parseInt(procedurePageNumber) : 0,
      procedure_pdf_number1:
        Object.keys(procedure).length !== 0 ? parseInt(procedurePDFName) : 0,
      diagnosis_name1:
        Object.keys(diagonsis).length !== 0 ? diagonsis?.name : "",
      diagnosis_alias_name1:
        Object.keys(selectedDiagonsisAlias).length !== 0
          ? selectedDiagonsisAlias
          : "",
      diagnosis_page_number1:
        Object.keys(diagonsis).length !== 0 ? parseInt(diagnosisPageNumber) : 0,
      diagnosis_pdf_number1:
        Object.keys(diagonsis).length !== 0 ? parseInt(diagnosisPDFName) : 0,
      document_name1: Object.keys(document).length !== 0 ? document.name : "",
      document_page_number1:
        Object.keys(document).length !== 0
          ? documentEndNumber !== ""
            ? `${documentPageNumber} - ${documentEndNumber}`
            : `${documentPageNumber}`
          : 0,
      document_pdf_number1:
        Object.keys(document).length !== 0 ? parseInt(documentPDFName) : 0,
      evidence_name1: Object.keys(evidence).length !== 0 ? evidence.name : "",
      evidence_name_alias1:
        Object.keys(selectedEvidenceAlias).length !== 0
          ? selectedEvidenceAlias
          : "",
      evidence_page_number1:
        Object.keys(evidence).length !== 0 ? parseInt(evidencePageNumber) : 0,
      evidence_pdf_number1:
        Object.keys(evidence).length !== 0 ? parseInt(evidencePDFName) : 0,
      clinical_attribute_name1:
        Object.keys(clinicalAttribute).length !== 0
          ? clinicalAttribute.name
          : "",
      clinical_attribute_name_alias1:
        Object.keys(selectedClinicalAttributeAlias).length !== 0
          ? selectedClinicalAttributeAlias
          : "",
      clinical_attribute_page_number1:
        Object.keys(clinicalAttribute).length !== 0
          ? parseInt(clinicalAttributtePageNumber)
          : 0,
      clinical_attribute_pdf_number1:
        Object.keys(clinicalAttribute).length !== 0
          ? parseInt(clinicalAttributtePDFName)
          : 0,
      clinical_attribute_value1:
        Object.keys(clinicalAttribute).length !== 0
          ? selectedClinicalAttributeValue
          : "",
      clinical_attribute_unit1:
        Object.keys(clinicalAttribute).length !== 0
          ? selectedClinicalAttributeTestUnit.name
          : "",
      clinical_attribute_doc_name1:
        Object.keys(selectedClinicalAttributeDocName).length !== 0
          ? selectedClinicalAttributeDocName.name
          : "",
      remarks: remarks,
      written_type_document1:
        docWrittenType && docWrittenType.id && docWrittenType.id !== ""
          ? docWrittenType.id
          : "",
      written_type_clinical_attribute1:
        cliWrittenType && cliWrittenType.id && cliWrittenType.id !== ""
          ? cliWrittenType.id
          : "",
      written_type_evidence1:
        eviWrittenType && eviWrittenType.id && eviWrittenType.id !== ""
          ? eviWrittenType.id
          : "",
      written_type_procedure1:
        proWrittenType && proWrittenType.id && proWrittenType.id !== ""
          ? proWrittenType.id
          : "",
      written_type_diagnosis1:
        diaWrittenType && diaWrittenType.id && diaWrittenType.id !== ""
          ? diaWrittenType.id
          : "",
      verification_result: claim.adjudicationResult,
      case_type: claim.caseType,
    };

    diagnosisList.map((item, index) => {
      Object.assign(data, { [`diagnosis_name${index + 2}`]: item.name });
      Object.assign(data, { [`diagnosis_alias_name${index + 2}`]: item.alias });
      Object.assign(data, {
        [`diagnosis_page_number${index + 2}`]: parseInt(item.pageNumber),
      });
      Object.assign(data, {
        [`diagnosis_pdf_number${index + 2}`]: parseInt(item.pdfName),
      });
      Object.assign(data, {
        [`written_type_diagnosis${index + 2}`]: item.writtenType,
      });
    });
    evidenceList.map((item, index) => {
      Object.assign(data, { [`evidence_name${index + 2}`]: item.name });
      Object.assign(data, { [`evidence_name_alias${index + 2}`]: item.alias });
      Object.assign(data, {
        [`evidence_page_number${index + 2}`]: parseInt(item.pageNumber),
      });
      Object.assign(data, {
        [`evidence_pdf_number${index + 2}`]: parseInt(item.pdfName),
      });
      Object.assign(data, {
        [`written_type_evidence${index + 2}`]: item.writtenType,
      });
    });
    documentList.map((item, index) => {
      Object.assign(data, { [`document_name${index + 2}`]: item.name });
      Object.assign(data, {
        [`document_page_number${index + 2}`]: item.pageNumber,
      });
      Object.assign(data, {
        [`document_pdf_number${index + 2}`]: item.pdfName,
      });
      Object.assign(data, {
        [`written_type_document${index + 2}`]: item.writtenType,
      });
    });
    clinicalAttributeList.map((item, index) => {
      Object.assign(data, {
        [`clinical_attribute_name${index + 2}`]: item.name,
      });
      Object.assign(data, {
        [`clinical_attribute_name_alias${index + 2}`]: item.alias,
      });
      Object.assign(data, {
        [`clinical_attribute_page_number${index + 2}`]: parseInt(
          item.pageNumber
        ),
      });
      Object.assign(data, {
        [`clinical_attribute_pdf_number${index + 2}`]: parseInt(item.pdfName),
      });
      Object.assign(data, {
        [`clinical_attribute_value${index + 2}`]: item.valueType,
      });
      Object.assign(data, {
        [`clinical_attribute_unit${index + 2}`]: item.testUnit,
      });
      Object.assign(data, {
        [`written_type_clinical_attribute${index + 2}`]: item.writtenType,
      });
      Object.assign(data, {
        [`clinical_attribute_doc_name${index + 2}`]: item.docName,
      });
    });
    

    apiFetch("/annotation", data, "JSON")
      .then((response) => setDone(true))
      .catch((error) => {
        setDone(false);
        setError(error);
      });
  }
  return (
    <Grid style={{ margin: 3 }}>
      {done === false && error === "" ? (
        <Grid>
          <Grid style={{ display: "flex", justifyContent: "space-between" }}>
            <h3 style={{ marginTop: 2 }}>Add Annotation in this claim</h3>
            <Grid
              onClick={() => setRuleView("ALLRULE")}
              style={{ cursor: "pointer" }}
            >
              <InfoOutlined />
            </Grid>
          </Grid>

          <Grid container direction="column">
            <Grid item direction="column" style={{ padding: 5 }}>
              <p>
                {" "}
                <b>Excepted Results</b>
              </p>
              <FormAutocomplete
                manualOption={true}
                placeholder={"Choose Excepted Results"}
                optionList={exceptedNameList}
                setSelectedData={handleExceptedResults}
                displayValue={"name"}
                selectInsurer={"vitraya"}
              />
            </Grid>
            <Divider />
            <Grid item direction="column" style={{ padding: 5 }}>
              <p>
                <b>Select Procedure</b>{" "}
              </p>
              {Object.keys(procedureName).length !== 0 && (
                <FormAutocomplete
                  manualOption={true}
                  id="procedures"
                  placeholder="Choose Procedure"
                  optionList={procedureName}
                  setSelectedData={setProcedure}
                  displayValue={"name"}
                  selectInsurer={"vitraya"}
                />
              )}
              {Object.keys(procedureName).length === 0 && (
                <p>woops! no procedure for this protocol 🙅</p>
              )}

              {procedure && Object.keys(procedure).length !== 0 && (
                <Grid>
                  <p>
                    <b>
                      Select alias for{" "}
                      {procedure && procedure.name && procedure.name}
                    </b>{" "}
                  </p>
                  <FormAutocomplete
                    module="procedures"
                    id="procedure_alias"
                    placeholder="Choose alias"
                    type="alias"
                    setSelectedData={setSelectedProcedureAlias}
                    name={procedure.name}
                  />
                  <p>
                    <b>Keyword Type:</b>
                  </p>
                  <FormAutocomplete
                    manualOption={true}
                    placeholder={"Choose Keyword type"}
                    optionList={wriitenTypeList}
                    setSelectedData={setProWrittenType}
                    displayValue={"name"}
                    selectInsurer={"vitraya"}
                    //selectedValue={proWrittenType}
                  />
                  {editPage !== "edit_procedurePAGE" && (
                    <ShowNumber
                      type={"Page"}
                      number={procedurePageNumber}
                      setInput={setEditPage}
                      message={"procedurePAGE"}
                    />
                  )}
                  {editPage === "edit_procedurePAGE" && (
                    <EditNumber
                      setEditPage={setEditPage}
                      input={procedurePageNumber}
                      setInput={setProcedurePageNumber}
                      type={"Page"}
                    />
                  )}
                  {editPDF !== "edit_procedurePDF" && (
                    <ShowNumber
                      type={"PDF"}
                      number={procedurePDFName}
                      setInput={setEditPDF}
                      message={"procedurePDF"}
                    />
                  )}
                  {editPDF === "edit_procedurePDF" && (
                    <EditNumber
                      setEditPage={setEditPDF}
                      input={procedurePDFName}
                      setInput={setProcedurePDFName}
                      type={"PDF"}
                    />
                  )}
                </Grid>
              )}
            </Grid>
            <Divider />
            <Grid item direction="column" style={{ padding: 5 }}>
              <EditEntity
                data={diagnosisList}
                optionList={diagonsisNames}
                entityName={"diagnosis"}
                module={"diagnoses"}
                setData={setDiagnosisList}
              />
              <Grid
                style={{
                  display: "flex",
                  alignItems: "space-between",
                  justifyContent: "space-between",
                }}
              >
                <p>
                  <b>Select Diagonsis</b>{" "}
                </p>
                {diagonsis && diagonsis.name && diagnosisList.length !== 1 && (
                  <Grid
                    style={{ cursor: "pointer" }}
                    onClick={() => handleAddOccrances("diagnosis")}
                  >
                    <AddCircleRounded />
                  </Grid>
                )}
              </Grid>
              {diagonsisNames.length !== 0 && (
                <FormAutocomplete
                  manualOption={true}
                  id="diagonsis"
                  placeholder="Choose Diagonsis"
                  optionList={diagonsisNames}
                  setSelectedData={setDiagonsis}
                  displayValue={"name"}
                  selectInsurer={"vitraya"}
                  clear={diagonsis === "" ? true : false}
                  setClear={setClear}
                />
              )}
              {diagonsisNames.length === 0 && (
                <p>woops! no diagnosis for this protocol 🙅</p>
              )}

              {diagonsis && diagonsis.name && (
                <Grid>
                  <p>
                    <b>
                      Select alias for{" "}
                      {diagonsis && diagonsis.name && diagonsis.name}
                    </b>{" "}
                  </p>
                  <FormAutocomplete
                    module="diagnoses"
                    id="diagnosis_alias"
                    placeholder="Choose alias"
                    type="alias"
                    setSelectedData={setSelectedDiagonsisAlias}
                    name={diagonsis.name}
                  />
                  <p>
                    <b>Keyword Type:</b>
                  </p>
                  <FormAutocomplete
                    manualOption={true}
                    placeholder={"Choose Keyword Type"}
                    optionList={wriitenTypeList}
                    setSelectedData={setDiaWrittenType}
                    displayValue={"name"}
                    selectInsurer={"vitraya"}
                    //selectedValue={diaWrittenType}
                  />
                  {editPage !== "edit_diagonsisPAGE" && (
                    <ShowNumber
                      type={"Page"}
                      number={diagnosisPageNumber}
                      setInput={setEditPage}
                      message={"diagonsisPAGE"}
                    />
                  )}
                  {editPage === "edit_diagonsisPAGE" && (
                    <EditNumber
                      setEditPage={setEditPage}
                      input={diagnosisPageNumber}
                      setInput={setDiagnosisPageNumber}
                      type={"Page"}
                    />
                  )}
                  {editPDF !== "edit_diagonsisPDF" && (
                    <ShowNumber
                      type={"PDF"}
                      number={diagnosisPDFName}
                      setInput={setEditPDF}
                      message={"diagonsisPDF"}
                    />
                  )}
                  {editPDF === "edit_diagonsisPDF" && (
                    <EditNumber
                      setEditPage={setEditPDF}
                      input={diagnosisPDFName}
                      setInput={setDiagnosisPDFName}
                      type={"PDF"}
                    />
                  )}
                </Grid>
              )}
            </Grid>
            <Divider />
            <Grid item direction="column" style={{ padding: 5 }}>
              <EditEntity
                data={documentList}
                entityName={"document"}
                module={"document"}
                endPage={documentEndNumber}
                setData={setDocumentList}
              />
              <Grid
                style={{
                  display: "flex",
                  alignItems: "space-between",
                  justifyContent: "space-between",
                }}
              >
                <p>
                  <b>Select Document</b>{" "}
                </p>
                {document && document.name && (
                  <Grid
                    style={{ cursor: "pointer" }}
                    onClick={() => handleAddOccrances("document")}
                  >
                    <AddCircleRounded />
                  </Grid>
                )}
              </Grid>

              <FormAutocomplete
                module="document"
                id="document"
                placeholder="Choose Document"
                setSelectedData={setDocument}
                displayValue={{ option1: "name" }}
                selectInsurer={"vitraya"}
                clear={document === "" ? true : false}
                setClear={setClear}
              />

              {document && document.name && (
                <Grid>
                  <p>
                    <b>Keyword Type:</b>
                  </p>
                  <FormAutocomplete
                    manualOption={true}
                    placeholder={"Choose Keyword Type"}
                    optionList={wriitenTypeList}
                    setSelectedData={setDocWrittenType}
                    displayValue={"name"}
                    selectInsurer={"vitraya"}
                    //selectedValue={docWrittenType}
                  />
                  {editPage !== "edit_documentPAGE" && (
                    <ShowNumber
                      type={"Page"}
                      number={documentPageNumber}
                      setInput={setEditPage}
                      message={"documentPAGE"}
                    />
                  )}
                  {editPage === "edit_documentPAGE" && (
                    <EditNumber
                      setEditPage={setEditPage}
                      input={documentPageNumber}
                      setInput={setDocumentPageNumber}
                      type={"Page"}
                    />
                  )}
                  <p>
                    <b>Enter Page End Number </b>{" "}
                  </p>
                  <FormTextField
                    inputValue={documentEndNumber}
                    setInputValue={setDocumentEndNumber}
                    types="number"
                    //inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                  />
                  {parseInt(documentEndNumber) > totalPages && (
                    <p style={{ color: "red" }}>
                      {" "}
                      Entered page number is more than the total no of pages
                    </p>
                  )}
                  {/* {parseInt(documentEndNumber) > totalPages && setDocumentEndNumber('')}                     */}
                  {editPDF !== "edit_documentPDF" && (
                    <ShowNumber
                      type={"PDF"}
                      number={documentPDFName}
                      setInput={setEditPDF}
                      message={"documentPDF"}
                    />
                  )}
                  {editPDF === "edit_documentPDF" && (
                    <EditNumber
                      setEditPage={setEditPDF}
                      input={documentPDFName}
                      setInput={setDocumentPDFName}
                      type={"PDF"}
                    />
                  )}
                </Grid>
              )}
            </Grid>
            <Divider />
            <Grid item direction="column" style={{ padding: 5 }}>
              <EditEntity
                data={evidenceList}
                optionList={evidenceNames}
                entityName={"evidence"}
                module={"evidence"}
                setData={setEvidenceList}
              />
              <Grid
                style={{
                  display: "flex",
                  alignItems: "space-between",
                  justifyContent: "space-between",
                }}
              >
                <p>
                  <b>Select Evidence</b>{" "}
                </p>
                {evidence && evidence.name && (
                  <Grid
                    style={{ cursor: "pointer" }}
                    onClick={() => handleAddOccrances("evidence")}
                  >
                    <AddCircleRounded />
                  </Grid>
                )}
              </Grid>
              {evidenceNames.length !== 0 && (
                <FormAutocomplete
                  manualOption={true}
                  id="evidence_alias"
                  placeholder="Choose Evidence"
                  setSelectedData={setEvidence}
                  optionList={evidenceNames}
                  displayValue={"name"}
                  selectInsurer={"vitraya"}
                  setClear={setClear}
                  clear={evidence === "" ? true : false}
                />
              )}
              {evidenceNames.length === 0 && (
                <p>woops! no evidence for this protocol 🙅</p>
              )}

              {evidence && evidence.name && (
                <Grid>
                  <p>
                    <b>
                      Select alias for{" "}
                      {evidence && evidence.name && evidence.name}
                    </b>{" "}
                  </p>
                  <FormAutocomplete
                    module="evidence"
                    id="evidence_alias"
                    placeholder="Choose alias"
                    type="alias"
                    setSelectedData={setSelectedEvidenceAlias}
                    name={evidence.name}
                  />
                  <p>
                    <b>Keyword Type:</b>
                  </p>
                  <FormAutocomplete
                    manualOption={true}
                    placeholder={"Choose Keyword Type"}
                    optionList={wriitenTypeList}
                    setSelectedData={setEviWrittenType}
                    displayValue={"name"}
                    selectInsurer={"vitraya"}
                    //selectedValue={eviWrittenType}
                  />
                  {editPage !== "edit_evidencePAGE" && (
                    <ShowNumber
                      type={"Page"}
                      number={evidencePageNumber}
                      setInput={setEditPage}
                      message={"evidencePAGE"}
                    />
                  )}
                  {editPage === "edit_evidencePAGE" && (
                    <EditNumber
                      setEditPage={setEditPage}
                      input={evidencePageNumber}
                      setInput={setEvidencePageNumber}
                      type={"Page"}
                    />
                  )}
                  {editPDF !== "edit_evidencePDF" && (
                    <ShowNumber
                      type={"PDF"}
                      number={evidencePDFName}
                      setInput={setEditPDF}
                      message={"evidencePDF"}
                    />
                  )}
                  {editPDF === "edit_evidencePDF" && (
                    <EditNumber
                      setEditPage={setEditPDF}
                      input={evidencePDFName}
                      setInput={setEvidencePDFName}
                      type={"PDF"}
                    />
                  )}
                </Grid>
              )}
            </Grid>
            <Divider />
            <Grid item direction="column" style={{ padding: 5 }}>
              <EditEntity
                data={clinicalAttributeList}
                optionList={clinicalAttributeNames}
                entityName={"clinical_attribute"}
                module={"clinicalAttribute"}
                setData={setClinicalAttributeList}
              />
              <Grid
                style={{
                  display: "flex",
                  alignItems: "space-between",
                  justifyContent: "space-between",
                }}
              >
                <p>
                  <b>Select Clinical Attribute</b>{" "}
                </p>
                {clinicalAttribute && clinicalAttribute.name && (
                  <Grid
                    style={{ cursor: "pointer" }}
                    onClick={() => handleAddOccrances("clinicalAttribute")}
                  >
                    <AddCircleRounded />
                  </Grid>
                )}
              </Grid>
              {clinicalAttributeNames.length !== 0 && (
                <FormAutocomplete
                  manualOption={true}
                  id="clinicalAttribute"
                  placeholder="Choose Clinical Attribute"
                  optionList={clinicalAttributeNames}
                  setSelectedData={setClinicalAttribute}
                  displayValue={"name"}
                  selectInsurer={"vitraya"}
                  clear={clinicalAttribute === "" ? true : false}
                  setClear={setClear}
                />
              )}
              {clinicalAttributeNames.length === 0 && (
                <p>woops! no clinical attribute for this protocol 🙅</p>
              )}
              {clinicalAttribute && clinicalAttribute.name && (
                <Grid>
                  <p>
                    <b>
                      Select alias for{" "}
                      {clinicalAttribute &&
                        clinicalAttribute.name &&
                        clinicalAttribute.name}
                    </b>{" "}
                  </p>
                  <FormAutocomplete
                    module="clinicalAttribute"
                    id="clinical_attribute_alias"
                    placeholder="Choose alias"
                    type="alias"
                    setSelectedData={setSelectedClinicalAttributeAlias}
                    name={clinicalAttribute.name.replace(" ", "")}
                  />
                  <p>
                    <b>Keyword Type:</b>
                  </p>
                  <FormAutocomplete
                    manualOption={true}
                    placeholder={"Choose Keyword Type"}
                    optionList={wriitenTypeList}
                    setSelectedData={setCliWrittenType}
                    displayValue={"name"}
                    selectInsurer={"vitraya"}
                    //selectedValue={cliWrittenType}
                  />
                  <p>
                    <b>Set value </b>{" "}
                  </p>
                  <FormTextField
                    inputValue={selectedClinicalAttributeValue}
                    setInputValue={setSelectedClinicalAttributeValue}
                    placeholder={"Enter Value"}
                  />
                  <p>
                    {" "}
                    <b>Select test unit</b>
                  </p>
                  <FormAutocomplete
                    id="testUnit"
                    displayValue="name"
                    placeholder="Choose Test Unit"
                    module={"clinicalUnit"}
                    selectInsurer={"vitraya"}
                    clear={clear}
                    setClear={setClear}
                    setSelectedData={setSelectedClinicalAttributeTestUnit}
                  />
                  <b>Document Name</b>
                  <FormAutocomplete
                    module="document"
                    id="document"
                    placeholder="Choose Document"
                    setSelectedData={setSelectedClinicalAttributeDocName}
                    displayValue={{ option1: "name" }}
                    selectInsurer={"vitraya"}
                    clear={document === "" ? true : false}
                    setClear={setClear}
                  />
                  {editPage !== "edit_clinicalAttributePAGE" && (
                    <ShowNumber
                      type={"Page"}
                      number={clinicalAttributtePageNumber}
                      setInput={setEditPage}
                      message={"clinicalAttributePAGE"}
                    />
                  )}
                  {editPage === "edit_clinicalAttributePAGE" && (
                    <EditNumber
                      setEditPage={setEditPage}
                      input={clinicalAttributtePageNumber}
                      setInput={setClinicalAttributePageNumber}
                      type={"Page"}
                    />
                  )}
                  {editPDF !== "edit_clinicalAttributePDF" && (
                    <ShowNumber
                      type={"PDF"}
                      number={clinicalAttributtePDFName}
                      setInput={setEditPDF}
                      message={"clinicalAttributePDF"}
                    />
                  )}
                  {editPDF === "edit_clinicalAttributePDF" && (
                    <EditNumber
                      setEditPage={setEditPDF}
                      input={clinicalAttributtePDFName}
                      setInput={setClinicalAttributtePDFName}
                      type={"PDF"}
                    />
                  )}
                </Grid>
              )}
            </Grid>
            <Divider />
            <Grid item direction="column" style={{ padding: 5 }}>
              <p>
                <b>Remarks :</b>
              </p>
              <FormTextField inputValue={remarks} setInputValue={setRemarks} />
            </Grid>
          </Grid>
          <Grid
            style={{
              marginTop: 15,
              display: "flex",
              justifyContent: "space-between",
              padding: 5,
            }}
          >
            <Button onClick={handleClose} color="primary">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              color="primary"
              variant="contained"
              disabled={exceptedResult === "" ? true : false}
            >
              Save
            </Button>
          </Grid>
        </Grid>
      ) : (
        error === "" && (
          <Alert onClose={handleCloseAlert} severity="success">
            Annotation done successfully for {claim.referenceClaimId}
          </Alert>
        )
      )}
      {error !== "" && (
        <Alert onClose={handleCloseAlert} severity="error">
          {error}
        </Alert>
      )}
    </Grid>
  );
}

function EditNumber(props) {
  const { input, setInput, type, setEditPage } = props;
  const totalPages = sessionStorage.getItem("totalPages");
  const totalPDF = sessionStorage.getItem("totalPDF");
  return (
    <Grid
      style={{
        display: "flex",
        alignItems: "space-between",
        justifyContent: "space-between",
      }}
    >
      <Grid>
        <p>
          <b>Edit {type} Number</b>
        </p>
        <FormTextField
          inputValue={input}
          setInputValue={setInput}
          types="number"
          //inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
        />
        {type === "Page" && parseInt(input) > totalPages && (
          <p style={{ color: "red" }}>
            {" "}
            Entered page number is more than the total no of pages
          </p>
        )}
        {type === "PDF" && parseInt(input) > totalPDF && (
          <p style={{ color: "red" }}>
            {" "}
            Entered PDF number is more than the total no of PDFs
          </p>
        )}
      </Grid>
      <Grid
        style={{ cursor: "pointer" }}
        onClick={() =>
          type === "PDF"
            ? parseInt(input) <= totalPDF
              ? setEditPage("")
              : alert("Enter Correct PDF")
            : parseInt(input) <= totalPages
            ? setEditPage("")
            : alert("Enter Correct Number")
        }
      >
        <CheckIcon />
      </Grid>
    </Grid>
  );
}
function ShowNumber(props) {
  const { type, number, setInput, message } = props;
  return (
    <Grid
      style={{
        display: "flex",
        alignItems: "space-between",
        justifyContent: "space-between",
      }}
    >
      <p>
        {" "}
        <b> {type} Number -</b> {number}
      </p>
      <Grid
        style={{ cursor: "pointer" }}
        onClick={() => setInput(`edit_${message}`)}
      >
        <EditIcon />
      </Grid>
    </Grid>
  );
}
function EditEntity(props) {
  const [openEditDialog, setOpenDialog] = useState(false);
  const [editIndex, setEditIndex] = useState();

  const handleEdit = (data, index) => {
    setOpenDialog(true);
    setEditIndex(index);
  };
  const handleUpdateData = (obj) => {
    const newArr = [...props.data];
    newArr[editIndex] = obj;
    props.setData && props.setData(newArr);
  };

  const tableStyle = {
    border: "1px solid black",
    padding: "5px",
    width: "100%",
    marginTop: 2,
  };
  return (
    <Grid>
      {props.data.map((item, index) => (
        <Grid style={{ marginTop: 10 }}>
          <Grid
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "space-between",
              paddingTop: 5,
            }}
          >
            <b>
              {props.entityName.toUpperCase()} - {index + 1}
            </b>
            <Grid onClick={() => handleEdit(item, index)}>
              {" "}
              <EditIcon />{" "}
            </Grid>
          </Grid>
          <table style={tableStyle}>
            <tr>
              <td>
                <b> Name :</b>
              </td>
              <td>{item.name}</td>
            </tr>
            {props.entityName !== "document" && (
              <tr>
                <td>
                  <b> Alias :</b>
                </td>
                <td>{Object.keys(item.alias).length !== 0 && item.alias}</td>
              </tr>
            )}

            <tr>
              <td>
                <b> Keyword Type :</b>
              </td>
              <td>{item.writtenType}</td>
            </tr>
            <tr>
              <td>
                <b>Page Number :</b>
              </td>
              <td>{item.pageNumber}</td>
            </tr>
            <tr>
              <td>
                <b> PDF Number :</b>
              </td>
              <td>{item.pdfName}</td>
            </tr>
            {props.entityName === "clinical_attribute" && (
              <>
                <tr>
                  <td>
                    <b> Value Type :</b>
                  </td>
                  <td>{item.valueType}</td>
                </tr>
                <tr>
                  <td>
                    <b> Test Unit :</b>
                  </td>
                  <td>{item.testUnit}</td>
                </tr>
                <tr>
                  <td>
                    <b> Document Name :</b>
                  </td>
                  <td>{item.docName}</td>
                </tr>
              </>
            )}
          </table>
        </Grid>
      ))}
      <FormDialog
        openDialog={openEditDialog}
        setOpenDialog={setOpenDialog}
        viewDataInComponent={"editAnnotationEntity"}
        editableData={props.data[editIndex]}
        optionList={props.optionList}
        entityName={props.entityName}
        module={props.module}
        buttonText={["Update Changes"]}
        handleButtonClick={handleUpdateData}
      />
    </Grid>
  );
}

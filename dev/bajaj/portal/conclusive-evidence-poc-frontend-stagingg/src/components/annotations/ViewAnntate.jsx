import React, { useEffect, useState } from "react";
import { Alert, Grid, Snackbar } from "@mui/material";
import { Divider } from "@material-ui/core";
import EditIcon from "@mui/icons-material/Edit";
import EditAnnotation from "./EditAnnotation";
import CloseIcon from "@mui/icons-material/Close";
import Moment from "moment";
import { AuthContext } from "../../context/auth-context";
import useApiFetch from "../../hooks/useApiFetch";
const tableStyle = {
  border: "1px solid black",
  padding: "5px",
  width: "100%",
  marginTop: "15px",
};

function ViewAnntate(props) {
  const { viewData, claimInfo } = props;
  const [editInfo, setEditInfo] = useState({
    data: "",
    index: "",
    show: false,
    id: "",
    entityName: "",
  });
  const [editChanges, setEditChanges] = useState(false);
  const [procedureName, setProcedureName] = useState({});
  const [clinicalAttributeNames, setClinicalAttributeNames] = useState([]);
  const [diagonsisNames, setDiagonsisNames] = useState([]);
  const [evidenceNames, setEvidenceNames] = useState([]);
  const [procedureList, setProcedureList] = useState([]);
  const [diagnosisList, setDiagnosisList] = useState([]);
  const [documentList, setDocumentList] = useState([]);
  const [evidenceList, setEvidenceList] = useState([]);
  const [clinicalList, setClinicalList] = useState([]);
  const [openResponse, setOpenResponse] = useState(false);
  const auth = React.useContext(AuthContext);
  const apiFetch = useApiFetch();

  useEffect(() => {
    if (claimInfo.length === 0) {
      return;
    }
    const diagName = [];
    const eviName = [];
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
      claimInfo.procedures &&
        claimInfo.procedures.length !== 0 &&
        setProcedureName(claimInfo.procedures);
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
    viewData?.procedure_name1 &&
      setProcedureList([
        {
          name: viewData?.procedure_name1,
          code: viewData?.procedure_code,
          alias: viewData?.procedure_alias_name1,
          pdf: viewData?.procedure_pdf_number1,
          page: viewData?.procedure_page_number1,
          Keyword: viewData?.written_type_procedure1,
        },
      ]);
    fetchDiagnosis(viewData);
    fetchDocuments(viewData);
    fetchEvidence(viewData);
    fetchClinicalAtrributes(viewData);
  }, [viewData]);
  useEffect(() => {
    if (editChanges) {
      SubmitChanges();
    }
  }, [editChanges]);

  function getClinicalAttribute() {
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
      finalArray.push({ name: item.replace(" ", "") });
    });
    console.log(finalArray);
    setClinicalAttributeNames(finalArray);
  }
  function fetchDiagnosis(viewData) {
    const diagnosis = [];
    viewData?.diagnosis_name1 &&
      diagnosis.push({
        name: viewData?.diagnosis_name1,
        alias: viewData?.diagnosis_alias_name1,
        pdf: viewData?.diagnosis_pdf_number1,
        page: viewData?.diagnosis_page_number1,
        Keyword: viewData?.written_type_diagnosis1,
      });
    viewData?.diagnosis_name2 &&
      diagnosis.push({
        name: viewData?.diagnosis_name2,
        alias: viewData?.diagnosis_alias_name2,
        pdf: viewData?.diagnosis_pdf_number2,
        page: viewData?.diagnosis_page_number2,
        Keyword: viewData?.written_type_diagnosis2,
      });
    setDiagnosisList(diagnosis);
  }
  function fetchDocuments(viewData) {
    const documentsData = [];
    viewData?.document_name1 &&
      documentsData.push({
        name: viewData?.document_name1,
        pdf: viewData?.document_pdf_number1,
        page: viewData?.document_page_number1,
        Keyword: viewData?.written_type_document1,
      });
    viewData?.document_name2 &&
      documentsData.push({
        name: viewData?.document_name2,
        pdf: viewData?.document_pdf_number2,
        page: viewData?.document_page_number2,
        Keyword: viewData?.written_type_document2,
      });
    viewData?.document_name3 &&
      documentsData.push({
        name: viewData?.document_name3,
        pdf: viewData?.document_pdf_number3,
        page: viewData?.document_page_number3,
        Keyword: viewData?.written_type_document3,
      });
    viewData?.document_name4 &&
      documentsData.push({
        name: viewData?.document_name4,
        pdf: viewData?.document_pdf_number4,
        page: viewData?.document_page_number4,
        Keyword: viewData?.written_type_document4,
      });
    viewData?.document_name5 &&
      documentsData.push({
        name: viewData?.document_name5,
        pdf: viewData?.document_pdf_number5,
        page: viewData?.document_page_number5,
        Keyword: viewData?.written_type_document5,
      });
    viewData?.document_name6 &&
      documentsData.push({
        name: viewData?.document_name6,
        pdf: viewData?.document_pdf_number6,
        page: viewData?.document_page_number6,
        Keyword: viewData?.written_type_document6,
      });

    documentsData.length !== 0 && setDocumentList(documentsData);
  }
  function fetchEvidence(viewData) {
    const evidence = [];
    viewData?.evidence_name1 &&
      evidence.push({
        name: viewData?.evidence_name1,
        alias: viewData?.evidence_name_alias1,
        pdf: viewData?.evidence_pdf_number1,
        page: viewData?.evidence_page_number1,
        Keyword: viewData?.written_type_evidence1,
      });
    viewData?.evidence_name2 &&
      evidence.push({
        name: viewData?.evidence_name2,
        alias: viewData?.evidence_name_alias2,
        pdf: viewData?.evidence_pdf_number2,
        page: viewData?.evidence_page_number2,
        Keyword: viewData?.written_type_evidence2,
      });
    setEvidenceList(evidence);
  }
  function fetchClinicalAtrributes(viewData) {
    const clinicalAttributes = [];
    viewData?.clinical_attribute_name1 &&
      clinicalAttributes.push({
        name: viewData?.clinical_attribute_name1,
        alias: viewData?.clinical_attribute_name_alias1,
        pdf: viewData?.clinical_attribute_pdf_number1,
        page: viewData?.clinical_attribute_page_number1,
        value: viewData?.clinical_attribute_value1,
        unit: viewData?.clinical_attribute_unit1,
        Keyword: viewData?.written_type_clinical_attribute1,
        docName: viewData?.clinical_attribute_doc_name1,
      });
    viewData?.clinical_attribute_name2 &&
      clinicalAttributes.push({
        name: viewData?.clinical_attribute_name2,
        alias: viewData?.clinical_attribute_name_alias2,
        pdf: viewData?.clinical_attribute_pdf_number2,
        page: viewData?.clinical_attribute_page_number2,
        value: viewData?.clinical_attribute_value2,
        unit: viewData?.clinical_attribute_unit2,
        Keyword: viewData?.written_type_clinical_attribute2,
        docName: viewData?.clinical_attribute_doc_name2,
      });
    viewData?.clinical_attribute_name3 &&
      clinicalAttributes.push({
        name: viewData?.clinical_attribute_name3,
        alias: viewData?.clinical_attribute_name_alias3,
        pdf: viewData?.clinical_attribute_pdf_number3,
        page: viewData?.clinical_attribute_page_number3,
        value: viewData?.clinical_attribute_value3,
        unit: viewData?.clinical_attribute_unit3,
        Keyword: viewData?.written_type_clinical_attribute3,
        docName: viewData?.clinical_attribute_doc_name3,
      });
    viewData?.clinical_attribute_name4 &&
      clinicalAttributes.push({
        name: viewData?.clinical_attribute_name4,
        alias: viewData?.clinical_attribute_name_alias4,
        pdf: viewData?.clinical_attribute_pdf_number4,
        page: viewData?.clinical_attribute_page_number4,
        value: viewData?.clinical_attribute_value4,
        unit: viewData?.clinical_attribute_unit4,
        Keyword: viewData?.written_type_clinical_attribute4,
        docName: viewData?.clinical_attribute_doc_name4,
      });

    setClinicalList(clinicalAttributes);
  }

  const TableShowEdit = (props) => {
    const { item } = props;
    return (
      <table style={tableStyle}>
        <tr>
          <td>
            <b> Name :</b>
          </td>
          <td>{item?.name}</td>
        </tr>
        {props.entityName !== "document" && (
          <tr>
            <td>
              <b> Alias :</b>
            </td>
            <td>{item?.alias}</td>
          </tr>
        )}

        <tr>
          <td>
            <b> Keyword Type :</b>
          </td>
          <td>{item?.Keyword}</td>
        </tr>
        <tr>
          <td>
            <b>Page Number :</b>
          </td>
          <td>{item?.page}</td>
        </tr>
        <tr>
          <td>
            <b> PDF Number :</b>
          </td>
          <td>{item?.pdf}</td>
        </tr>
        {props.entityName === "clinicalAttribute" && (
          <>
            <tr>
              <td>
                <b> Value Type :</b>
              </td>
              <td>{item?.value}</td>
            </tr>
            <tr>
              <td>
                <b> Test Unit :</b>
              </td>
              <td>{item?.unit}</td>
            </tr>
            <tr>
              <td>
                <b> Document Name :</b>
              </td>
              <td>{item?.docName}</td>
            </tr>
          </>
        )}
      </table>
    );
  };

  const ShowEntity = (props) => {
    const { data, displayName, entityName, optionList = [] } = props;
    console.log(optionList);
    const handleEdit = (data, index, entityName) => {
      setEditInfo({
        data: data,
        index: index,
        show: true,
        id: `${entityName}+${index}`,
        entityName: entityName,
      });
      setEditChanges(false);
    };
    const handleCloseEdit = (show, id) => {
      setEditInfo({
        data: [],
        index: show,
        show: false,
        id: id,
        entityName: "",
      });
    };
    const handleUpdateData = (obj) => {
      const newArr = [...data];
      newArr[editInfo.index] = obj;
      props.setData && props.setData(newArr);
      handleCloseEdit(false, 0);
      setEditChanges(true);
    };
    return (
      <Grid item container style={{ marginTop: 15 }}>
        <Grid>
          <h4>{displayName}</h4>
        </Grid>

        {data.map((item, index) => (
          <>
            <Grid
              style={{
                cursor: "pointer",
                display: "flex",
                minWidth: "100%",
                flexDirection: "row",
                alignContent: "space-between",
                justifyContent: "flex-end",
              }}
              onClick={() =>
                editInfo.id !== `${entityName}+${index}`
                  ? handleEdit(item, index, entityName)
                  : handleCloseEdit(false, 0)
              }
            >
              {editInfo.id !== `${entityName}+${index}` && <EditIcon />}
              {editInfo.id === `${entityName}+${index}` && <CloseIcon />}
            </Grid>
            {editInfo.id !== `${entityName}+${index}` && (
              <TableShowEdit item={item} entityName={entityName} />
            )}
            {editInfo.show === true &&
              editInfo.id === `${entityName}+${index}` && (
                <EditAnnotation
                  editableData={editInfo.data}
                  entityName={editInfo.entityName}
                  handleClose={handleUpdateData}
                  optionList={optionList}
                />
              )}
          </>
        ))}
      </Grid>
    );
  };
  function SubmitChanges() {
    const data = {
      annotated_on: Moment(new Date()).format("YYYY-MM-DDTHH:mm:ss.sssZ"),
      reference_claim_id: viewData?.reference_claim_id,
      claim_id: viewData?.claim_id,
      procedure_code: viewData?.procedure_code,
      procedure_name: viewData?.procedure_name,
      username: auth.state.user,
      expected_result: viewData?.expected_result,
      verification_result: viewData?.verification_result,
      case_type: viewData?.case_type,
      remarks: viewData?.remarks,
      procedure_name1: procedureList[0]?.name,
      procedure_alias_name1: procedureList[0]?.alias,
      procedure_page_number1: procedureList[0]?.page,
      procedure_pdf_number1: procedureList[0]?.pdf,
      written_type_procedure1: procedureList[0]?.Keyword,
    };

    diagnosisList.map((item, index) => {
      Object.assign(data, { [`diagnosis_name${index + 1}`]: item.name });
      Object.assign(data, { [`diagnosis_alias_name${index + 1}`]: item.alias });
      Object.assign(data, {
        [`diagnosis_page_number${index + 1}`]: parseInt(item.page),
      });
      Object.assign(data, {
        [`diagnosis_pdf_number${index + 1}`]: parseInt(item.pdf),
      });
      Object.assign(data, {
        [`written_type_diagnosis${index + 1}`]: item.Keyword,
      });
    });
    evidenceList.map((item, index) => {
      Object.assign(data, { [`evidence_name${index + 1}`]: item.name });
      Object.assign(data, { [`evidence_name_alias${index + 1}`]: item.alias });
      Object.assign(data, {
        [`evidence_page_number${index + 1}`]: parseInt(item.page),
      });
      Object.assign(data, {
        [`evidence_pdf_number${index + 1}`]: parseInt(item.pdf),
      });
      Object.assign(data, {
        [`written_type_evidence${index + 1}`]: item.Keyword,
      });
    });
    documentList.map((item, index) => {
      Object.assign(data, { [`document_name${index + 1}`]: item.name });
      Object.assign(data, {
        [`document_page_number${index + 1}`]: item.page,
      });
      Object.assign(data, {
        [`document_pdf_number${index + 1}`]: item.pdf,
      });
      Object.assign(data, {
        [`written_type_document${index + 1}`]: item.Keyword,
      });
    });
    clinicalList.map((item, index) => {
      Object.assign(data, {
        [`clinical_attribute_name${index + 1}`]: item.name,
      });
      Object.assign(data, {
        [`clinical_attribute_name_alias${index + 1}`]: item.alias,
      });
      Object.assign(data, {
        [`clinical_attribute_page_number${index + 1}`]: parseInt(item.page),
      });
      Object.assign(data, {
        [`clinical_attribute_pdf_number${index + 1}`]: parseInt(item.pdf),
      });
      Object.assign(data, {
        [`clinical_attribute_value${index + 1}`]: item.value,
      });
      Object.assign(data, {
        [`clinical_attribute_unit${index + 1}`]: item.unit,
      });
      Object.assign(data, {
        [`written_type_clinical_attribute${index + 1}`]: item.Keyword,
      });
      Object.assign(data, {
        [`clinical_attribute_doc_name${index + 1}`]: item.docName,
      });
    });
    const finalData = {
      method: "PUT",
      data: data,
    };
    apiFetch(`/annotation/${viewData?.id}`, finalData, "JSON")
      .then((response) => setOpenResponse(true))
      .catch((error) => {
        console.log(error);
      });
  }
  const handleCloseAlert = () => {
    setOpenResponse(false);
    //setOpenAnnotaion(false);
    window.location.reload();
  };
  return (
    <Grid container style={{ padding: 10 }}>
      <Grid item container>
        <h4>General Information</h4>
        <table style={tableStyle}>
          <tr>
            <td>
              <b> Claim Id :</b>
            </td>
            <td>{viewData?.reference_claim_id}</td>
          </tr>
          <tr>
            <td>
              <b> Case Type :</b>
            </td>
            <td>{viewData?.case_type}</td>
          </tr>
          <tr>
            <td>
              <b> User Name :</b>
            </td>
            <td>{viewData?.username}</td>
          </tr>
          <tr>
            <td>
              <b>Date :</b>
            </td>
            <td>
              {viewData?.annotated_on
                .slice(0, 10)
                .split("-")
                .reverse()
                .join("-")}
            </td>
          </tr>
          <tr>
            <td>
              <b> Remarks :</b>
            </td>
            <td>{viewData?.remarks}</td>
          </tr>

          <tr>
            <td>
              <b> Excepted Result :</b>
            </td>
            <td>{viewData?.expected_result}</td>
          </tr>
          <tr>
            <td>
              <b> Verification Results :</b>
            </td>
            <td>{viewData?.verification_result}</td>
          </tr>
        </table>
      </Grid>

      {procedureList.length !== 0 && (
        <ShowEntity
          displayName="Procedure"
          data={procedureList}
          entityName="procedure"
          module="procedure"
          setData={setProcedureList}
          optionList={procedureName}
        />
      )}
      <Divider />
      {diagnosisList.length !== 0 && (
        <ShowEntity
          displayName="Diagnosis"
          data={diagnosisList}
          entityName="diagnosis"
          optionList={diagonsisNames}
          module={"diagnoses"}
          setData={setDiagnosisList}
        />
      )}
      {documentList.length !== 0 && (
        <ShowEntity
          displayName="Documents"
          data={documentList}
          entityName="document"
          module={"document"}
          setData={setDocumentList}
        />
      )}
      {evidenceList.length !== 0 && (
        <ShowEntity
          displayName="Evidences"
          data={evidenceList}
          entityName="evidence"
          module={"evidence"}
          optionList={evidenceNames}
          setData={setEvidenceList}
        />
      )}
      {clinicalList.length !== 0 && (
        <ShowEntity
          displayName="Clinical Attributes"
          data={clinicalList}
          entityName="clinicalAttribute"
          optionList={clinicalAttributeNames}
          setData={setClinicalList}
        />
      )}

      <Divider />
      <Snackbar
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        open={openResponse}
        onClose={handleCloseAlert}
        key={"bottom" + "left"}
        autoHideDuration={2000}
      >
        <Alert severity="success" onClose={handleCloseAlert}>
          {" "}
          Changes Saved Successfully
        </Alert>
      </Snackbar>
    </Grid>
  );
}

export default ViewAnntate;

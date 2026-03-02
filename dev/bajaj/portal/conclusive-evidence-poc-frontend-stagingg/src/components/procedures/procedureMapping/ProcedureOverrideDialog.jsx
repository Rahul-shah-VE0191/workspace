import React, { useEffect, useState } from "react";
import FormAutocomplete from "../../atoms/FormComponents/FormAutocomplete";
import FormButton from "../../atoms/FormComponents/FormButton";
import FormMultiSelect from "../../atoms/FormComponents/FormMultiSelect";
import {
  Link,
  Paper,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
} from "@material-ui/core";
import useApiFetch from "../../../hooks/useApiFetch";
import { useParams, useHistory } from "react-router-dom";
import DeleteDialog from "../../atoms/CustomComponents/DeleteDialog";
import OverlayLoader from "../../atoms/CustomComponents/OverlayLoader";
import AddEditRules from "./AddEditRules";
import { map, remove, pick, omit, uniq, xor, compact } from "lodash";
import LowPriorityIcon from "@material-ui/icons/LowPriority";
import IconButton from "@material-ui/core/IconButton";
import FormDialog from "../../atoms/FormComponents/FormDialog";
import FormRadioDisplay from "../../atoms/FormComponents/FormRadioDisplay";
import {
  CacheDispatchContext,
  CacheStateContext,
} from "../../../context/cache-context";

function ProcedureOverride(props) {
  const apiFetch = useApiFetch();
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const { path = "", viewName = "", code = "" } = useParams();
  const history = useHistory();
  const [procedure, setProcedure] = React.useState({});
  const [procedureGroup, setProcedureGroup] = React.useState({});
  const [openFormDialog, setOpenFormDialog] = React.useState(false);
  const [dialogData, setDialogData] = React.useState([]);
  const [fieldData, setFieldData] = React.useState({});
  const {
    createPreAuth,
    preathProcedure,
    selectedPreAuthItems,
    PreAuthconfiguration,
    caseType,
    modification_history,
    type,
  } = props;
  const [selectInsurer, setSelectInsurer] = useState("");
  const [selectedItems, setSelectedItems] = React.useState({
    fk_diagnosis: [],
    fk_document: [],
    fk_tissue: [],
    fk_drug: [],
    fk_evidence: [],
    fk_clinical_attribute: [],
    fk_clinical_inc_document: [],
    fk_clinical_exc_document: [],
    fk_exc_document: [],
  });
  let documentSegregationData = [];
  let clinicalAttributeData = [];
  let proceduresData = [];
  let diagnosisData = [];
  let evidenceData = [];
  let drugsData = [];
  let tissuesData = [];
  let queryRuleConfig = {};
  let ruleConfig = {};

  const [fkExclusionDocument, setFkExclusionDocument] = useState({});
  const [openDialog, setOpenDialog] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [resetList, setResetList] = React.useState([]);
  const [ruleExpanded, setRuleExpanded] = React.useState([]);
  const [procedureRuleList, setProcedureRuleList] = useState([
    { id: 1, level: 1, parentId: "1" },
  ]);
  const [diagnosisRuleList, setDiagnosisRuleList] = useState([
    { id: 1, level: 1, parentId: "1" },
  ]);
  const [documentRuleList, setDocumentRuleList] = useState([
    { id: 1, level: 1, parentId: "1" },
  ]);
  const [clinicalTermsRuleList, setClinicalTermsRuleList] = useState([
    { id: 1, level: 1, parentId: "1" },
  ]);
  const [rulesConfigurationList, setRulesConfigurationList] = useState([
    { id: 1, level: 1, parentId: "1" },
  ]);
  const [newRulesConfigurationList, setNewRulesConfigurationList] = useState([
    { id: 1, level: 1, parentId: "1" },
  ]);

  const moduleName = path ? path[0].toUpperCase() + path.slice(1) : "";

  useEffect(() => {
    setSelectInsurer(props.selectedInsurerValue);
  }, [props.selectedInsurerValue]);
  useEffect(() => {
    createPreAuth === false && setProcedure(props.overrideProcedure);
  }, [props.overrideProcedure]);

  useEffect(() => {
    procedure !== null &&
      Object.keys(procedure).length > 0 &&
      procedure &&
      procedure.procedure_group &&
      setProcedureGroup(procedure.procedure_group);
  }, [procedure]);

  useEffect(() => {
    const items = {
      fk_diagnosis: selectedPreAuthItems && selectedPreAuthItems.fk_diagnosis,
      fk_document: selectedPreAuthItems && selectedPreAuthItems.fk_document,
      fk_tissue: selectedPreAuthItems && selectedPreAuthItems.fk_tissue,
      fk_drug: selectedPreAuthItems && selectedPreAuthItems.fk_drug,
      fk_evidence: selectedPreAuthItems?.fk_evidence,
      fk_clinical_attribute:
        selectedPreAuthItems && selectedPreAuthItems.fk_clinical_attribute,
      fk_exc_document:
        selectedPreAuthItems && selectedPreAuthItems.fk_exc_document,
      fk_clinical_inc_document:
        selectedPreAuthItems && selectedPreAuthItems.fk_clinical_inc_document,
      fk_clinical_exc_document:
        selectedPreAuthItems && selectedPreAuthItems.fk_clinical_exc_document,
    };
    const procedureRuleConfigData =
      PreAuthconfiguration &&
      handleExtractionForUI(
        PreAuthconfiguration.procedureRule,
        "procedureRule"
      );
    setProcedureRuleList(procedureRuleConfigData);
    const diagnosisRuleConfigData =
      PreAuthconfiguration &&
      handleExtractionForUI(
        PreAuthconfiguration.diagnosisRule,
        "diagnosisRule"
      );
    setDiagnosisRuleList(diagnosisRuleConfigData);
    const documentRuleConfigData =
      PreAuthconfiguration &&
      handleExtractionForUI(PreAuthconfiguration.documentRule, "documentRule");
    setDocumentRuleList(documentRuleConfigData);
    const clinicalTermsConfigData =
      PreAuthconfiguration &&
      handleExtractionForUI(
        PreAuthconfiguration?.clinicalTermsRule,
        "clinicalTermsRule"
      );
    setClinicalTermsRuleList(clinicalTermsConfigData);
    setSelectedItems({ ...selectedItems, ...items });
  }, [createPreAuth, type]);

  useEffect(() => {
    dialogData && dialogData.length > 0 && setOpenFormDialog(true);
  }, [dialogData]);

  useEffect(() => {
    if (dialogData && dialogData.length > 0) {
      setDialogData([]);
      setResetList({});
      setOpenFormDialog(false);
      setFieldData({});
    }
  }, [selectedItems, rulesConfigurationList]);

  const handleItemsSelect = (items) => {
    setSelectedItems({ ...selectedItems, ...items });
  };

  const handleDataExtractionForDb = (rules) => {
    const newList = rules.map((rule, index) =>
      rule && rule.statements
        ? {
            booleanOperator: rule.booleanOperator,
            statements: extractDataForDB(rule),
          }
        : db_statement_update(omit(rule, ["id", "level", "parentId"]))
    );
    return newList && newList.length > 0 ? newList[0] : {};
  };

  const handleExtractionForUI = (rules, ruleParam) => {
    const newList = rules.map((rule, index) =>
      rule && rule.statements
        ? {
            id: 1,
            level: 1,
            parentId: "1",
            booleanOperator: rule.booleanOperator,
            statements: extractDataForUI(
              rule,
              {
                id: 1,
                level: 1,
                parentId: "1",
              },
              ruleParam
            ),
          }
        : { ...rule, ...{ id: 1, level: 1, parentId: "1" } }
    );
    return newList;
  };

  const extractDataForUI = (rule, idData, ruleParam) => {
    return (
      rule &&
      rule.statements.map((statement, index) => {
        if (statement && statement.id) {
          const newSub =
            statement && statement.booleanOperator
              ? [
                  `${statement.parentId}`,
                  `sub_${statement.parentId}_${statement.id}`,
                  `sub_${ruleParam}_${statement.parentId}_${statement.id}`,
                ]
              : [
                  `${statement.parentId}_${statement.id}`,
                  `${ruleParam}_${statement.parentId}_${statement.id}`,
                ];
          setRuleExpanded((oldState) => [...oldState, ...newSub]);
        }
        if (statement && statement.id) return statement;
        const statementList = rule.statements.filter((item) => item && item.id);

        const statementId =
          rule && rule.statements && rule.statements.length > 0
            ? statementList && statementList.length > 0
              ? statementList[statementList.length - 1].id + 1
              : 1
            : 1;

        const level =
          statementList && statementList.length > 0
            ? statementList[statementList.length - 1].level
            : idData.level + 1;
        statement.id = statementId;
        statement.level = level;
        statement.parentId = `${idData.parentId}_${statementId}`;
        const newSub =
          statement && statement.booleanOperator
            ? [
                `${idData.parentId}_${statementId}`,
                `sub_${idData.parentId}_${statementId}`,
                `sub_${ruleParam}_${idData.parentId}_${statementId}`,
              ]
            : [
                `${idData.parentId}_${statementId}`,
                `${ruleParam}_${idData.parentId}_${statementId}`,
              ];
        setRuleExpanded((oldState) => [...oldState, ...newSub]);

        if (statement.statements) {
          extractDataForUI(
            statement,
            {
              id: statementId,
              level: level,
              parentId: `${idData.parentId}_${statementId}`,
            },
            ruleParam
          );
        }
        return statement;
      })
    );
  };
  const db_statement_update = (statement) => {
    let statementKeys = [
      "valuesToFind",
      "documentExclusionList",
      "documentInclusionList",
    ];
    if ("valueToCompare" in statement) {
      statement["entityName"] = "clinicalattribute";
      // Object.assign(statement,temp_statement)
      statement["valueToCompare"] =
        statement &&
        statement["valueToCompare"] &&
        statement["valueToCompare"]["id"]
          ? statement["valueToCompare"] && statement["valueToCompare"]["id"]
          : "";
      clinicalAttributeData = uniq([
        ...clinicalAttributeData,
        statement["valueToCompare"],
      ]);
    }
    statementKeys.map((key) => {
      if (statement && statement[key] && statement[key].length > 0) {
        let valueList = statement[key].map(
          (valueItem) => valueItem && valueItem.id
        );
        if (
          key === "documentExclusionList" ||
          key === "documentInclusionList" ||
          (statement.entityName === "document" && key === "valuesToFind")
        ) {
          if (valueList.length > 0) {
            const docList = xor(documentSegregationData, valueList);

            const docFinalList = compact(docList);

            if (docList && docList.length > 0) {
              documentSegregationData = uniq([
                ...documentSegregationData,
                ...docFinalList,
              ]);
            }
          }
        }

        if (
          key === "valuesToFind" &&
          statement &&
          statement.valuesToFind &&
          statement.valuesToFind.length > 0
        ) {
          if (statement.entityName === "procedures") {
            proceduresData = uniq([...proceduresData, ...valueList]);
          } else if (statement.entityName === "diagnoses") {
            diagnosisData = uniq([...diagnosisData, ...valueList]);
          } else if (statement.entityName === "evidence") {
            evidenceData = uniq([...evidenceData, ...valueList]);
          } else if (statement.entityName === "drugs") {
            drugsData = uniq([...drugsData, ...valueList]);
          } else if (statement.entityName === "tissues") {
            tissuesData = uniq([...tissuesData, ...valueList]);
          }
        }
        statement[key] = valueList;
      }
    });

    return statement;
  };

  const extractDataForDB = (rule) => {
    remove(
      rule.statements,
      (statement) => !statement.operator && !statement.booleanOperator
    );
    return (
      rule &&
      rule.statements.map((statement, index) => {
        delete statement.id;
        delete statement.parentId;
        delete statement.level;
        statement = db_statement_update(statement);
        if (statement.statements) {
          extractDataForDB(statement);
        }
        return statement;
        // return omit(statement, ['id', 'level', 'parentId']);
      })
    );
  };
  const handleSelectedItemsData = () => {
    return {
      fk_diagnosis: selectedItems.fk_diagnosis.map((record) =>
        typeof record === "string" ? record : record.id
      ),
      fk_document: selectedItems.fk_document.map((record) =>
        typeof record === "string" ? record : record.id
      ),
      fk_tissue: selectedItems.fk_tissue.map((record) =>
        typeof record === "string" ? record : record.id
      ),
      fk_drug: selectedItems.fk_drug.map((record) =>
        typeof record === "string" ? record : record.id
      ),
      fk_evidence: selectedItems.fk_evidence.map((record) =>
        typeof record === "string" ? record : record.id
      ),
      fk_clinical_attribute: selectedItems.fk_clinical_attribute.map((record) =>
        typeof record === "string" ? record : record.id
      ),
      fk_exc_document: selectedItems.fk_exc_document.map((record) =>
        typeof record === "string" ? record : record.id
      ),
      fk_clinical_inc_document: selectedItems.fk_clinical_inc_document.map(
        (record) => (typeof record === "string" ? record : record.id)
      ),
      fk_clinical_exc_document: selectedItems.fk_clinical_exc_document.map(
        (record) => (typeof record === "string" ? record : record.id)
      ),
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    const configurationData = {
      procedureRule: handleDataExtractionForDb(procedureRuleList),
      diagnosisRule: handleDataExtractionForDb(diagnosisRuleList),
      documentRule: handleDataExtractionForDb(documentRuleList),
      clinicalTermsRule: handleDataExtractionForDb(clinicalTermsRuleList),
      segregationDocumentTypes: documentSegregationData,
      clinicalAttributeKeywordList: clinicalAttributeData,
      proceduresList: proceduresData,
      diagnosisList: diagnosisData,
      evidenceList: evidenceData,
      drugsList: drugsData,
      tissuesList: tissuesData,
    };
    const selectedItemsData = handleSelectedItemsData();
    const data = {
      fk_procedure: createPreAuth === false ? procedure.id : preathProcedure.id,
      case_type: createPreAuth === false ? caseType : "PRE_AUTH",
      ...selectedItemsData,
      ...configurationData,
    };
    const editDataa = {
      fk_procedure: createPreAuth === false ? procedure.id : preathProcedure.id,
      case_type: createPreAuth === false ? caseType : "PRE_AUTH",
      modification_history: modification_history,
      ...selectedItemsData,
      ...configurationData,
    };

    const urlPath =
      createPreAuth === false
        ? `/rules/${
            props.type !== "other" ? code : props.protocolId
          }?org=${selectInsurer == 'nivabupa' ? 'maxbupa':selectInsurer}`
        : `/rules`;
    const viewData =
      createPreAuth === false
        ? { method: "PUT", data: JSON.stringify(editDataa) }
        : JSON.stringify(data);

    apiFetch(`${urlPath}`, viewData)
      .then((result) => {
        setLoading(false);
        createPreAuth === false &&
          alert(
            `Succesfully ${
              props.type !== "other"
                ? "override created"
                : createPreAuth === false
                ? `${caseType} case is edited`
                : "PRE_AUTH case is edited"
            }  for ${procedure.name} in ${selectInsurer}`
          );
        createPreAuth === true &&
          alert(`Preauth case is saved for ${preathProcedure.name} `);
        createPreAuth === false &&
          props.type !== "other" &&
          history.push({
            pathname: `/rules`,
            state: {
              headerText: {
                avatarText: "PP",
                title: "Procedure Protocols",
                url: "/rules",
                id: "rules",
                displayText: "Procedure Protocols",
              },
              selectedId: "rules",
            },
          });
        createPreAuth === true && props.setCloseDialog(true);
        props.type === "other" && props.setSubmitProtocol(true);
        props.type === "other" && props.setCloseDialog(false);
      })
      .catch((error) => {
        setLoading(false);
        console.error(error);
      });
    props.type === "other" && props.setSubmitProtocol(true);
    props.type === "other" && props.setCloseDialog(false);
  };

  const confirmDelete = () => {
    setOpenDialog(true);
  };

  const handleDelete = (dataId) => {
    const data = { id: dataId };
    setLoading(true);
    apiFetch(`/${path}/${code}?org=${selectInsurer}`, {
      method: "DELETE",
      data: data,
    })
      .then((result) => {
        setLoading(false);
        history.push("/rules");
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const handleListReorderClick = (id, stateField, data = []) => {
    if (stateField === "selectedItems") {
      setFieldData({ id: id, field: stateField });
      setDialogData(selectedItems[`${id}`]);
      setResetList(selectedItems[`${id}`]);
    } else if (stateField === "data") {
      setFieldData({ fieldId: id, data: data });
      setDialogData(data[`${id}`]);
      setResetList(data[`${id}`]);
    }
  };

  const checkingNestedStatement = (rule, field, operatorObject) => {
    if (
      rule &&
      rule.id === field.id &&
      rule.level === field.level &&
      rule.parentId === field.parentId
    ) {
      return {
        id: field.id,
        level: field.level,
        parentId: field.parentId,
        ...operatorObject,
      };
    } else if (rule && rule.statements) {
      const newData = rule.statements.map((statement, index) =>
        statement.id === field.id &&
        statement.level === field.level &&
        statement.parentId === field.parentId
          ? {
              id: field.id,
              level: field.level,
              parentId: field.parentId,
              ...operatorObject,
            }
          : checkingNestedStatement(statement, field, operatorObject)
      );

      return { ...rule, statements: newData };
    } else {
      return rule;
    }
  };

  const handleCloseFormDialog = () => {
    setOpenFormDialog(false);
    setDialogData([]);
    setFieldData({});
    setResetList([]);
  };

  const handleSaveReorderData = (fieldInfo) => {
    if (fieldInfo && fieldInfo.field === "selectedItems") {
      setSelectedItems({
        ...selectedItems,
        ...{ [`${fieldInfo.id}`]: dialogData },
      });
    } else {
      const updatedField = {
        ...fieldInfo.data,
        ...{ [`${fieldInfo.fieldId}`]: dialogData },
      };
      handleUpdateData(updatedField);
    }
  };
  const handleUpdateData = (field) => {
    const operatorObject = field && field.operator ? field : {};

    const updatedList = rulesConfigurationList.map((rule, index) =>
      checkingNestedStatement(rule, field, operatorObject)
    );

    setRulesConfigurationList(updatedList);
    setNewRulesConfigurationList && setNewRulesConfigurationList(updatedList);
  };

  return (
    <Grid container direction="column" justify="center" spacing={4}>
      <Grid item>
        <Paper
          elevation={0}
          style={{
            marginLeft: 90,
            marginRight: 20,
            padding: 30,
          }}
        >
          <form onSubmit={handleSubmit}>
            <Grid item container direction="column" spacing={3}>
              {createPreAuth === false && (
                <>
                  <Grid item lg={5} md={7} sm={10} xs={12}>
                    <Typography variant="body1">Procedure*</Typography>
                    <FormAutocomplete
                      module="procedures"
                      id="procedures"
                      setSelectedData={setProcedure}
                      displayValue={{
                        option1: "procedure_code",
                        option2: "name",
                      }}
                      disabled={true}
                      selectedValue={procedure}
                    />
                  </Grid>
                  {procedure && procedure.procedure_group && (
                    <Grid item lg={5} md={7} sm={10} xs={12}>
                      <Typography variant="body1">Procedure Group</Typography>
                      <Typography variant="body2">
                        {procedure.procedure_group.name || ""}
                      </Typography>
                    </Grid>
                  )}
                  <Grid item lg={5} md={7} sm={10} xs={12}>
                    <Typography variant="body1">Case Type :</Typography>
                    <Typography variant="body2">{caseType}</Typography>
                  </Grid>
                </>
              )}
              {createPreAuth === true && (
                <>
                  <Grid item lg={5} md={7} sm={10} xs={12}>
                    <Typography variant="body1">Procedure*</Typography>
                    <Typography variant="body1">
                      {preathProcedure.procedure_code} - {preathProcedure.name}
                    </Typography>
                  </Grid>
                  {procedure && procedure.procedure_group && (
                    <Grid item lg={5} md={7} sm={10} xs={12}>
                      <Typography variant="body1">Procedure Group</Typography>
                      <Typography variant="body2">
                        {procedure.procedure_group.name || ""}
                      </Typography>
                    </Grid>
                  )}
                  <Grid item lg={5} md={7} sm={10} xs={12}>
                    <Typography variant="body1">Case Type :</Typography>
                    <Typography variant="body1">Pre-AUTH</Typography>
                  </Grid>
                </>
              )}

              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                style={{ marginBottom: 20 }}
                container
              >
                <Grid item>
                  <Typography variant="body1" gutterBottom>
                    Documents
                  </Typography>
                </Grid>
                <Grid item container direction="row">
                  <Grid item xs={11}>
                    <FormMultiSelect
                      id="fk_document"
                      handleSelect={handleItemsSelect}
                      displayValue="name"
                      placeholder="Choose Document"
                      selectionLimit={10}
                      module={"document"}
                      returnValue={"ALL"}
                      selectInsurer={selectInsurer}
                      selectedValue={
                        selectedItems &&
                        selectedItems.fk_document &&
                        selectedItems.fk_document.length > 0
                          ? selectedItems.fk_document
                          : {}
                      }
                    />
                  </Grid>
                  <Grid item style={{ alignSelf: "center" }}>
                    <IconButton
                      size="small"
                      disabled={
                        selectedItems &&
                        selectedItems.fk_document &&
                        selectedItems.fk_document.length <= 1
                      }
                      onClick={() =>
                        handleListReorderClick("fk_document", "selectedItems")
                      }
                    >
                      <LowPriorityIcon
                        fontSize="small"
                        color="action"
                        style={{ cursor: "pointer" }}
                      />
                    </IconButton>
                  </Grid>
                </Grid>
              </Grid>
              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                style={{ marginBottom: 20 }}
                container
              >
                <Grid item>
                  <Typography variant="body1" gutterBottom>
                    Document Exclusion List
                  </Typography>
                </Grid>
                <Grid item container direction="row">
                  <Grid item xs={11}>
                    <FormMultiSelect
                      id="fk_exc_document"
                      selectInsurer={selectInsurer}
                      handleSelect={handleItemsSelect}
                      displayValue="name"
                      placeholder="Choose Document Exclusion List"
                      selectionLimit={10}
                      module={"document"}
                      returnValue={"ALL"}
                      selectedValue={
                        selectedItems &&
                        selectedItems.fk_exc_document &&
                        selectedItems.fk_exc_document.length > 0
                          ? selectedItems.fk_exc_document
                          : {}
                      }
                    />
                  </Grid>
                  <Grid item style={{ alignSelf: "center" }}>
                    <IconButton
                      size="small"
                      disabled={
                        selectedItems &&
                        selectedItems.fk_exc_document &&
                        selectedItems.fk_exc_document.length <= 1
                      }
                      onClick={() =>
                        handleListReorderClick(
                          "fk_exc_document",
                          "selectedItems"
                        )
                      }
                    >
                      <LowPriorityIcon
                        fontSize="small"
                        color="action"
                        style={{ cursor: "pointer" }}
                      />
                    </IconButton>
                  </Grid>
                </Grid>
              </Grid>

              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                style={{ marginBottom: 20 }}
                container
              >
                <Grid item>
                  <Typography variant="body1" gutterBottom>
                    Clinical Attributes Include Documents
                  </Typography>
                </Grid>
                <Grid item container direction="row">
                  <Grid item xs={11}>
                    <FormMultiSelect
                      id="fk_clinical_inc_document"
                      handleSelect={handleItemsSelect}
                      selectInsurer={selectInsurer}
                      displayValue="name"
                      placeholder="Choose Documents to include"
                      selectionLimit={10}
                      module={"document"}
                      returnValue={"ALL"}
                      selectedValue={
                        selectedItems &&
                        selectedItems.fk_clinical_inc_document &&
                        selectedItems.fk_clinical_inc_document.length > 0
                          ? selectedItems.fk_clinical_inc_document
                          : {}
                      }
                    />
                  </Grid>
                  <Grid item style={{ alignSelf: "center" }}>
                    <IconButton
                      size="small"
                      disabled={
                        selectedItems &&
                        selectedItems.fk_clinical_inc_document &&
                        selectedItems.fk_clinical_inc_document.length <= 1
                      }
                      onClick={() =>
                        handleListReorderClick(
                          "fk_clinical_inc_document",
                          "selectedItems"
                        )
                      }
                    >
                      <LowPriorityIcon
                        fontSize="small"
                        color="action"
                        style={{ cursor: "pointer" }}
                      />
                    </IconButton>
                  </Grid>
                </Grid>
              </Grid>
              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                style={{ marginBottom: 20 }}
                container
              >
                <Grid item>
                  <Typography variant="body1" gutterBottom>
                    Clinical Attributes Exclude Documents
                  </Typography>
                </Grid>
                <Grid item container direction="row">
                  <Grid item xs={11}>
                    <FormMultiSelect
                      id="fk_clinical_exc_document"
                      handleSelect={handleItemsSelect}
                      displayValue="name"
                      placeholder="Choose Documents to exclude"
                      selectInsurer={selectInsurer}
                      selectionLimit={10}
                      module={"document"}
                      returnValue={"ALL"}
                      selectedValue={
                        selectedItems &&
                        selectedItems.fk_clinical_exc_document &&
                        selectedItems.fk_clinical_exc_document.length > 0
                          ? selectedItems.fk_clinical_exc_document
                          : {}
                      }
                    />
                  </Grid>
                  <Grid item style={{ alignSelf: "center" }}>
                    <IconButton
                      size="small"
                      disabled={
                        selectedItems &&
                        selectedItems.fk_clinical_exc_document &&
                        selectedItems.fk_clinical_exc_document.length <= 1
                      }
                      onClick={() =>
                        handleListReorderClick(
                          "fk_clinical_exc_document",
                          "selectedItems"
                        )
                      }
                    >
                      <LowPriorityIcon
                        fontSize="small"
                        color="action"
                        style={{ cursor: "pointer" }}
                      />
                    </IconButton>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <AddEditRules
                  headerRuleText={"Procedure Rule"}
                  setRulesConfigurationList={setProcedureRuleList}
                  rulesConfigurationList={procedureRuleList}
                  editData={[PreAuthconfiguration]}
                  selectedItems={selectedItems}
                  handleListReorderClick={handleListReorderClick}
                  setSelectedItems={setSelectedItems}
                  fieldName={"procedureRule"}
                  type="PROCEDURERULE"
                  ruleExpanded={ruleExpanded}
                  selectInsurer={props.selectedInsurerValue}
                />
              </Grid>
              <Grid item xs={12}>
                <AddEditRules
                  headerRuleText={"Diagnosis Rule"}
                  setRulesConfigurationList={setDiagnosisRuleList}
                  rulesConfigurationList={diagnosisRuleList}
                  editData={[PreAuthconfiguration]}
                  selectedItems={selectedItems}
                  handleListReorderClick={handleListReorderClick}
                  setSelectedItems={setSelectedItems}
                  fieldName={"diagnosisRule"}
                  type="DIAGNOSISRULE"
                  ruleExpanded={ruleExpanded}
                  selectInsurer={props.selectedInsurerValue}
                />
              </Grid>
              <Grid item xs={12}>
                <AddEditRules
                  headerRuleText={"Document Rule"}
                  setRulesConfigurationList={setDocumentRuleList}
                  rulesConfigurationList={documentRuleList}
                  editData={[PreAuthconfiguration]}
                  selectedItems={selectedItems}
                  handleListReorderClick={handleListReorderClick}
                  setSelectedItems={setSelectedItems}
                  fieldName={"documentRule"}
                  type="DOCUMENTRULE"
                  ruleExpanded={ruleExpanded}
                  selectInsurer={props.selectedInsurerValue}
                />
              </Grid>
              <Grid item xs={12}>
                <AddEditRules
                  headerRuleText={"Clinical Terms Rule"}
                  setRulesConfigurationList={setClinicalTermsRuleList}
                  rulesConfigurationList={clinicalTermsRuleList}
                  editData={[PreAuthconfiguration]}
                  selectedItems={selectedItems}
                  handleListReorderClick={handleListReorderClick}
                  // setSelectedItems={setSelectedItems}
                  fieldName={"clinicalTermsRule"}
                  type="CLINICALTERMSRULE"
                  ruleExpanded={ruleExpanded}
                  selectInsurer={props.selectedInsurerValue}
                />
              </Grid>

              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                container
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                spacing={2}
              >
                {viewName && createPreAuth === false && (
                  <Grid item style={{ verticalAlign: "center" }}>
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={confirmDelete}
                    >
                      {`Delete ${moduleName}`}
                    </Button>
                  </Grid>
                )}
                {/* {
                  viewName && moduleName === "Rules" &&(
                    <Grid item  >

                      <Button
                       variant='contained'
                       color= 'primary'
                      onClick={()=>{console.log("Suspended!")}}
                      >
                        Suspend
                      </Button>
                      </Grid>
                  )
                } */}
                <Grid item>
                  <FormButton buttonText="Save" type="submit" />
                </Grid>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Grid>
      <DeleteDialog
        openDialog={openDialog}
        setOpenDialog={setOpenDialog}
        handleConfirm={handleDelete}
      />
      <FormDialog
        openDialog={openFormDialog}
        setOpenDialog={setOpenFormDialog}
        buttonText={["Save", "Close"]}
        viewDataInComponent={"DisplayListText"}
        dialogData={dialogData}
        setDialogData={setDialogData}
        resetList={resetList}
        setResetList={setResetList}
        listHeader={`Reorder alias`}
        fieldData={fieldData}
        viewItem={dialogData}
        type={"displayListText"}
        handleClick={handleCloseFormDialog}
        handleButtonClick={handleSaveReorderData}
        fullWidth={true}
      />
      {loading === true && <OverlayLoader openLoader={loading} />}
    </Grid>
  );
}

export default ProcedureOverride;

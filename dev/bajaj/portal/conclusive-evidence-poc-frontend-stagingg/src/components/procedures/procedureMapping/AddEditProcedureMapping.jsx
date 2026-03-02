import React, { useEffect, useMemo, useState } from "react";
import FormAutocomplete from "../../atoms/FormComponents/FormAutocomplete";
import BackButton from "../../atoms/FormComponents/BackButton";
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
  DialogActions,
  Divider,
} from "@material-ui/core";
import useApiFetch from "../../../hooks/useApiFetch";
import { useParams, useHistory, useLocation } from "react-router-dom";
import DeleteDialog from "../../atoms/CustomComponents/DeleteDialog";
import OverlayLoader from "../../atoms/CustomComponents/OverlayLoader";
import AddEditRules from "./AddEditRules";
import { map, remove, pick, omit, uniq, xor, compact } from "lodash";
import LowPriorityIcon from "@material-ui/icons/LowPriority";
import IconButton from "@material-ui/core/IconButton";
import FormDialog from "../../atoms/FormComponents/FormDialog";
import FormRadioDisplay from "../../atoms/FormComponents/FormRadioDisplay";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import {
  CacheDispatchContext,
  CacheStateContext,
} from "../../../context/cache-context";
import FormMenu from "../../atoms/FormComponents/FormMenu";
import OverRideDialog from "../../atoms/CustomComponents/OverRideDialog";
import CreatePreAuthDialogue from "./CreatePreathDialogue";
import Style from "../../atoms/CustomComponents/style";
import { Alert } from "@mui/material";
import clonedeep from "lodash.clonedeep";

function AddEditProcedureMapping() {
  const apiFetch = useApiFetch();
  const cacheDispatch = React.useContext(CacheDispatchContext);

  const { path = "", viewName = "", code = "" } = useParams();
  const history = useHistory();
  const [procedure, setProcedure] = React.useState({});
  const [procedureGroup, setProcedureGroup] = React.useState({});
  const [openFormDialog, setOpenFormDialog] = React.useState(false);
  const [dialogData, setDialogData] = React.useState([]);
  const [fieldData, setFieldData] = React.useState({});
  const location = useLocation().search;
  const [caseDialog, setCaseDialog] = useState(false);
  const getInsurer = new URLSearchParams(location).get("org");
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

  const [editData, setEditData] = React.useState([]);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [caseType, setCaseType] = React.useState("");
  const [resetList, setResetList] = React.useState([]);
  const [ruleExpanded, setRuleExpanded] = React.useState([]);
  const [notification, setNotification] = React.useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [openProdcedureOveride, setOpenProcedureOveride] = useState(false);
  const [showDialog, setShowDialog] = React.useState(false);
  const [selectedProdcedureOveride, setSelectedProdcedureOveride] =
    useState("");
  const [confirmInsurer, setConfirmInsurer] = useState([]);
  const [configCase, setConfigCase] = useState(false);
  const [newProcedure, setNewProcedure] = useState({});
  const [createPreAuth, setCreatePreAuth] = useState(false);
  const [showCaseType, setShowCaseType] = useState("");
  const [configDialogue, setConfigDialogue] = useState(false);
  const [preauthId, setPreAuthId] = useState();
  const [saveOtherType, setSaveOtherType] = useState(false);
  const [submitProtocol, setSubmitProtocol] = useState(false);
  const [changeOtherCase, setChangeOtherCase] = useState(false);
  const [cloneClinicalTermsRuleList, setCloneClinicalTermsRuleList] = useState(
    []
  );
  const [cloneDiagnosisRuleList, setCloneDiagnosisRuleList] = useState([]);
  const [cloneDocumentRuleList, setCloneDocumentRuleList] = useState([]);
  const [ruleId, setRuleId] = useState();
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

  const moduleName = path ? path[0].toUpperCase() + path.slice(1) : "";

  const RULES_PARAMS = [
    "procedureRule",
    "diagnosisRule",
    "documentRule",
    "clinicalTermsRule",
  ];
  useMemo(() => {
    const insurers = ["vitraya", "starhealth", "nivabupa", "ML", "bajaj"];
    const resultInsurer = [];
    if (viewName && viewName === "edit") {
      apiFetch(
        `/rules/${code}?org=${
          getInsurer === "nivabupa" ? "maxbupa" : getInsurer
        }`
      )
        .then((data) => {
          setEditData([data]);
        })
        .catch((error) => {
          console.log(error);
        });
      insurers.forEach((insurer) => {
        apiFetch(
          `/rules/exists/${code}?org=${
            insurer === "nivabupa" ? "maxbupa" : insurer
          }`
        )
          .then((data) => {
            data === false && resultInsurer.push(insurer);
          })
          .catch((error) => console.log(error));
      });
      setConfirmInsurer(resultInsurer);
    }
  }, []);

  useEffect(() => {
    procedure?.procedure_code &&
      apiFetch(
        `/rules/existence?org=${viewName === "edit" ? getInsurer : "vitraya"}`,
        { ["procedureCode"]: [procedure?.procedure_code] },
        "JSON"
      )
        .then((data) => {
          switch (data) {
            case true:
              viewName !== "edit" &&
                alert(`For ${procedure?.name} both the caseTypes  are exists`);
              viewName !== "edit" &&
                history.push({
                  pathname: "/rules",
                  state: {
                    headerText: {
                      avatarText: "PP",
                      title: "Procedure Protocols",
                      url: "/rules",
                      id: "rules",
                      displayText: "Procedure Protocols",
                    },
                  },
                });
              viewName === "edit" && setShowCaseType("true");
              break;
            case "PREAUTH":
              viewName !== "edit" && setShowCaseType("SETTLEMENT");
              viewName !== "edit" &&
                alert(
                  `For ${procedure?.name}  PREAUTH caseType is present already`
                );
              break;
            case "SETTLEMENT":
              viewName !== "edit" && setShowCaseType("PREAUTH");
              viewName !== "edit" &&
                alert(
                  `For ${procedure?.name}  SETTLEMENT caseType is present already`
                );
              break;
            default:
              break;
          }
        })
        .catch((err) => {
          console.error(err);
        });

    procedure?.procedure_group && setProcedureGroup(procedure.procedure_group);
    const data = { procedureCode: [procedure?.procedure_code + "_preauth"] };
    viewName === "" &&
      procedure?.procedure_code &&
      apiFetch(`/rules/searchPcode?org=vitraya`, data, "JSON")
        .then((data) => {
          setPreAuthId(data[0]?.id);
        })
        .catch((err) => console.error(err));
  }, [procedure]);

  useEffect(() => {
    procedure?.procedure_code &&
      apiFetch(
        "/procedures/allProcedureSearch",

        caseType === "SETTLEMENT"
          ? {
              // eslint-disable-next-line no-useless-computed-key
              ["procedureCodes"]: [procedure?.procedure_code + "_preauth"],
            }
          : {
              // eslint-disable-next-line no-useless-computed-key
              ["procedureCodes"]: [
                procedure?.procedure_code.replace("_preauth", ""),
              ],
            },
        "JSON"
      )
        .then((data) => {
          setNewProcedure(data);
        })
        .catch((err) => console.error(err));
  }, [caseType]);
  useEffect(() => {
    newProcedure?.procedure_code &&
      apiFetch(
        `/rules/searchPcode?org=vitraya`,
        // eslint-disable-next-line no-useless-computed-key
        { ["procedureCode"]: [newProcedure?.procedure_code] },
        "JSON"
      )
        .then((data) => {
          setRuleId(data[0].id);
        })
        .catch((err) => console.error(err));
  }, [newProcedure]);

  useEffect(()=>{
    const role = JSON.parse(localStorage.getItem('role'))
    if(role !== 'super_user'){
      const basePath = process.env.REACT_APP_BASE_URL;
      const redirectPath = '/apps/cev-ui/v0.3.0/claims';
      window.location.href = `${basePath}${redirectPath}`
    }
  },[])

  useEffect(() => {
    editData.map((data) => {
      const items = {
        fk_diagnosis: data.diagnosis,
        fk_document: data.document,
        fk_tissue: data.tissue,
        fk_drug: data.drug,
        fk_evidence: data.evidence,
        fk_clinical_attribute: data.clinicalAttributes,
        fk_exc_document: data.defaultDocumentExclusionList,
        fk_clinical_inc_document: data.defaultClinicalInclusionList,
        fk_clinical_exc_document: data.defaultClinicalExclusionList,
      };

      RULES_PARAMS.map((ruleParam) => {
        if (ruleParam === "procedureRule") {
          const procedureRuleConfigData = handleExtractionForUI(
            [data[ruleParam]],
            ruleParam
          );
          setProcedureRuleList(procedureRuleConfigData);
        } else if (ruleParam === "diagnosisRule") {
          const diagnosisRuleConfigData = handleExtractionForUI(
            [data[ruleParam]],
            ruleParam
          );
          setDiagnosisRuleList(diagnosisRuleConfigData);
        } else if (ruleParam === "documentRule") {
          const documentRuleConfigData = handleExtractionForUI(
            [data[ruleParam]],
            ruleParam
          );
          setDocumentRuleList(documentRuleConfigData);
        } else if (ruleParam === "clinicalTermsRule") {
          const clinicalTermsConfigData = handleExtractionForUI(
            [data[ruleParam]],
            ruleParam
          );
          setClinicalTermsRuleList(clinicalTermsConfigData);
        }
      });

      setCaseType(data.case_type);
      setSelectedItems({ ...selectedItems, ...items });
      data.procedures && setProcedure(data.procedures);
    });
  }, [editData]);

  const handleStringRadioButtonChange = (value) => {
    setCaseType(value);
  };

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

  useEffect(() => {
    submitProtocol !== false && handleSubmit();
  }, [submitProtocol]);

  const handleItemsSelect = (items) => {
    setSelectedItems({ ...selectedItems, ...items });
  };
  const handleConfigCaseDialogState = (event) => {
    setConfigCase(event.target.checked);
  };
  const handleCreatePreAuth = (event) => {
    setCreatePreAuth(event.target.checked);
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
      fk_diagnosis:
        diagnosisData &&
        diagnosisData.map((record) =>
          typeof record === "string" ? record : record.id
        ),
      fk_document:
        selectedItems.fk_document &&
        selectedItems.fk_document.map((record) =>
          typeof record === "string" ? record : record.id
        ),
      fk_tissue:
        selectedItems.fk_tissue &&
        selectedItems.fk_tissue.map((record) =>
          typeof record === "string" ? record : record.id
        ),
      fk_drug:
        selectedItems.fk_drug &&
        selectedItems.fk_drug.map((record) =>
          typeof record === "string" ? record : record.id
        ),
      fk_evidence:
        selectedItems &&
        selectedItems.fk_evidence.map((record) =>
          typeof record === "string" ? record : record?.id
        ),
      fk_clinical_attribute:
        clinicalAttributeData &&
        clinicalAttributeData.map((record) =>
          typeof record === "string" ? record : record.id
        ),
      fk_exc_document:
        selectedItems.fk_exc_document &&
        selectedItems.fk_exc_document.map((record) =>
          typeof record === "string" ? record : record.id
        ),
      fk_clinical_inc_document:
        selectedItems.fk_clinical_inc_document &&
        selectedItems.fk_clinical_inc_document.map((record) =>
          typeof record === "string" ? record : record.id
        ),
      fk_clinical_exc_document:
        selectedItems.fk_clinical_exc_document &&
        selectedItems.fk_clinical_exc_document.map((record) =>
          typeof record === "string" ? record : record.id
        ),
    };
  };

  const handleSubmit = (e = null) => {
    setLoading(true);
    e !== null && e.preventDefault();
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
      fk_procedure:
        viewName !== "edit" && caseType === "PRE_AUTH"
          ? newProcedure.id
          : procedure.id || "",
      case_type: caseType,
      ...selectedItemsData,
      ...configurationData,
    };
    const editDataa = {
      fk_procedure:
        viewName !== "edit" && caseType === "PRE_AUTH"
          ? newProcedure.id
          : procedure.id || "",
      case_type: caseType,
      modification_history:
        editData && editData[0] && editData[0].modification_history,
      ...selectedItemsData,
      ...configurationData,
    };

    const urlPath =
      viewName && viewName === "edit"
        ? `/rules/${code}?org=${
            getInsurer === "nivabupa" ? "maxbupa" : getInsurer
          }`
        : `/rules`;
    const viewData =
      viewName && viewName === "edit"
        ? { method: "PUT", data: JSON.stringify(editDataa) }
        : JSON.stringify(data);

    configCase === true && setConfigDialogue(true);
    apiFetch(`${urlPath}`, viewData)
      .then((result) => {
        setLoading(false);
        configCase !== true && setNotification(true);
        setSuccessMessage(
          `${getInsurer}'s rule for ${procedure?.name} is saved in the ${caseType}`
        );
        viewName !== "edit" &&
          configCase !== true &&
          alert(` Rule for ${procedure?.name} is saved in the ${caseType}`);
        setSaveOtherType(false);
        viewName &&
          viewName === "edit" &&
          setTimeout(() => {
            history.goBack();
          }, [1000]);
        viewName !== "edit" &&
          configCase !== true &&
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
      })
      .catch((error) => {
        alert(error);
      });
  };

  const handleSubmitCaseDialog = (e) => {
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
      fk_procedure:
        caseType === "SETTLEMENT" ? newProcedure.id : procedure.id || "",
      case_type: caseType === "PRE_AUTH" ? "SETTLEMENT" : "PRE_AUTH",
      ...selectedItemsData,
      ...configurationData,
    };

    const urlPath = `/rules`;
    const viewData = JSON.stringify(data);

    apiFetch(`${urlPath}`, viewData)
      .then((result) => {
        setLoading(false);
        alert(
          `Succesfully saved Settlement and Preauth for ${procedure?.name}`
        );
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
      })
      .catch((error) => {
        console.log("Error :", error);
      });
  };

  const confirmDelete = () => {
    setOpenDialog(true);
  };

  const handleDelete = (dataId) => {
    const data = { id: dataId };
    setLoading(true);
    apiFetch(`/${path}/${code}?org=${getInsurer}`, {
      method: "DELETE",
      data: data,
    })
      .then((result) => {
        setLoading(false);
        history.push("/rules");
      })
      .catch((error) => {
        console.log(error);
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
  };

  const EnableProcedureOveride = (props) => {
    const { onClose, selectedValue, open } = props;
    const handleClose = () => {
      onClose(selectedValue);
    };
    const handleListItemClick = (value) => {
      setShowDialog(true);
      onClose(value);
    };

    return (
      <Grid>
        {confirmInsurer.length !== 0 ? (
          <Dialog onClose={handleClose} open={open}>
            <div
              style={{ width: "400px", height: "200px", padding: "30px 80px" }}
            >
              <DialogTitle>Protocol Overrides</DialogTitle>
              <FormMenu
                options={confirmInsurer}
                handleMenuItemClick={handleListItemClick}
                selectOptionOnly={true}
              />
            </div>
          </Dialog>
        ) : (
          <Dialog onClose={handleClose} open={open}>
            <div
              style={{ width: "300px", height: "200px", padding: "40px 40px" }}
            >
              <h3>No insurers are available for creating overrides</h3>
            </div>
          </Dialog>
        )}

        <OverRideDialog
          selectedInsurerValue={selectedProdcedureOveride}
          open={showDialog}
          showDialog={showDialog}
          setCaseType={setCaseType}
          setShowDialog={setShowDialog}
          setRuleExpanded={setRuleExpanded}
          OverrideConfiguration={{
            procedureRule: procedureRuleList,
            diagnosisRule: diagnosisRuleList,
            documentRule: documentRuleList,
            clinicalTermsRule: clinicalTermsRuleList,
            segregationDocumentTypes: documentSegregationData,
            clinicalAttributeKeywordList: clinicalAttributeData,
            proceduresList: proceduresData,
            diagnosisList: diagnosisData,
            evidenceList: evidenceData,
            drugsList: drugsData,
            tissuesList: tissuesData,
          }}
          selectedItems={{
            fk_diagnosis:
              diagnosisData && diagnosisData.map((record) => record),
            fk_document:
              selectedItems.fk_document &&
              selectedItems.fk_document.map((record) => record),
            fk_tissue:
              selectedItems.fk_tissue &&
              selectedItems.fk_tissue.map((record) => record),
            fk_drug:
              selectedItems.fk_drug &&
              selectedItems.fk_drug.map((record) => record),
            fk_evidence:
              selectedItems.fk_evidence &&
              selectedItems.fk_evidence.map((record) => record),
            fk_clinical_attribute:
              clinicalAttributeData &&
              clinicalAttributeData.map((record) => record),
            fk_exc_document:
              selectedItems.fk_exc_document &&
              selectedItems.fk_exc_document.map((record) => record),
            fk_clinical_inc_document:
              selectedItems.fk_clinical_inc_document &&
              selectedItems.fk_clinical_inc_document.map((record) => record),
            fk_clinical_exc_document:
              selectedItems.fk_clinical_exc_document &&
              selectedItems.fk_clinical_exc_document.map((record) => record),
          }}
          procedure={procedure}
          caseType={caseType}
          modification_history={
            editData &&
            editData[0] &&
            editData[0].modification_history &&
            editData[0].modification_history
          }
        />
      </Grid>
    );
  };
  const handleCloseDialog = (value) => {
    setOpenProcedureOveride(false);
    setSelectedProdcedureOveride(value);
  };
  const previewPreAuth = () => {
    history.push(`/rules/view/${preauthId}?org=vitraya`);
  };
  const handleInfoSubmit = (e) => {
    e.preventDefault();
    let res = {};
    if (caseType === "SETTLEMENT") {
      res = {
        ...res,
        ...{
          ["procedureCode"]: [procedure?.procedure_code + "_preauth"],
        },
      };
    } else if (caseType === "PRE_AUTH") {
      res = {
        ...res,
        ...{
          ["procedureCode"]: [
            procedure?.procedure_code.replace("_preauth", ""),
          ],
        },
      };
    }
    setCloneDiagnosisRuleList(clonedeep(diagnosisRuleList));
    setCloneDocumentRuleList(clonedeep(documentRuleList));
    setCloneClinicalTermsRuleList(clonedeep(clinicalTermsRuleList));
    apiFetch(
      res.procedureCode !== "" && `/rules/searchPcode?org=${getInsurer}`,
      res,
      "JSON"
    )
      .then((data) => {
        data.length === 0 || data["message"] || data === "Keyword not found"
          ? handleSubmit()
          : setSaveOtherType(true);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  function ConfirmConfigDialogue(props) {
    const { open } = props;
    const classes = Style();
    const handleClose = () => {
      setConfigCase(false);
      setCaseDialog(false);
      history.push(`/rules`);
    };
    const handleDialogConfirm = () => {
      setConfigDialogue(false);
      setCaseDialog(true);
    };

    return (
      <Grid container>
        <Dialog
          open={open}
          onClose={handleClose}
          className={classes.dialogContainer}
        >
          <DialogTitle
            disableTypography
            id="alert-dialog-title"
            className={classes.dialogHeader}
          >
            <Typography variant="h6">
              {" "}
              Rule for {procedure?.name} in {caseType} is Saved
            </Typography>
          </DialogTitle>
          <Divider />
          <DialogContent>
            <Typography variant="body1">
              Are you sure you want to configure other case type too?
            </Typography>
          </DialogContent>
          <DialogActions style={{ padding: 20 }}>
            <Button variant="contained" onClick={handleClose} color="default">
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleDialogConfirm}
              color="primary"
            >
              Move Next
            </Button>
          </DialogActions>
        </Dialog>
      </Grid>
    );
  }

  function changeOtherCaseType() {
    setChangeOtherCase(true);
  }

  return (
    <Grid container direction="column" justify="center" spacing={4}>
      <Grid item container direction="row">
        <Grid item>
          <BackButton />
        </Grid>
        <Grid
          item
          direction="row"
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "80%",
          }}
        >
          <Grid item style={{ marginLeft: 30, verticalAlign: "center" }}>
            <Typography variant="h6">
              {viewName && viewName === "edit"
                ? `Edit ${moduleName} for ${getInsurer}`
                : `Create ${moduleName}`}
            </Typography>
          </Grid>

          {viewName === "edit" && getInsurer === "vitraya" && (
            <Grid item>
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  setOpenProcedureOveride(true);
                }}
              >
                Enable Procedure Override
              </Button>
              <EnableProcedureOveride
                selectedValue={selectedProdcedureOveride}
                open={openProdcedureOveride}
                onClose={handleCloseDialog}
              />
            </Grid>
          )}
          {viewName !== "edit" && showCaseType === "SETTLEMENT" && (
            <FormButton
              buttonText="View PreAuth"
              handleButtonClick={previewPreAuth}
            />
          )}
        </Grid>
      </Grid>
      <Grid item>
        <Paper
          elevation={0}
          style={{
            marginLeft: 90,
            marginRight: 20,
            padding: 30,
          }}
        >
          {caseDialog === false && (
            <form
              onSubmit={viewName !== "edit" ? handleSubmit : handleInfoSubmit}
            >
              <Grid item container direction="column" spacing={3}>
                <Grid item lg={5} md={7} sm={10} xs={12}>
                  <Typography variant="body1">Procedure*</Typography>
                  <FormAutocomplete
                    module={editData?.length === 0 ? "procedures" : ""}
                    id="procedures"
                    placeholder="Choose Procedure"
                    setSelectedData={setProcedure}
                    displayValue={{
                      option1: "procedure_code",
                      option2: "name",
                    }}
                    disabled={editData?.length > 0 ? true : false}
                    selectedValue={editData?.length > 0 ? procedure : {}}
                  />
                </Grid>

                {procedure && procedure.procedure_group && (
                  <Grid item lg={5} md={7} sm={10} xs={12}>
                    <Typography variant="body1">Procedure Group</Typography>
                    <Typography variant="body2">
                      {procedure?.procedure_group?.name || ""}
                    </Typography>
                  </Grid>
                )}
                <Grid item lg={5} md={7} sm={10} xs={12}>
                  <Typography variant="body1">Case Type</Typography>
                  {viewName !== "edit" && (
                    <Grid item container direction="row">
                      {showCaseType === "" && (
                        <>
                          <FormRadioDisplay
                            radioButtonState={caseType}
                            handleRadioButtonChange={
                              handleStringRadioButtonChange
                            }
                            radioButtonId={"PRE_AUTH"}
                            radioText="Pre Authorization"
                          />
                          <FormRadioDisplay
                            radioButtonState={caseType}
                            handleRadioButtonChange={
                              handleStringRadioButtonChange
                            }
                            radioButtonId={"SETTLEMENT"}
                            radioText="Settlement"
                          />
                        </>
                      )}
                      {showCaseType === "PREAUTH" && (
                        <FormRadioDisplay
                          radioButtonState={caseType}
                          handleRadioButtonChange={
                            handleStringRadioButtonChange
                          }
                          radioButtonId={"PRE_AUTH"}
                          radioText="Pre Authorization"
                        />
                      )}
                      {showCaseType === "SETTLEMENT" && (
                        <FormRadioDisplay
                          radioButtonState={caseType}
                          handleRadioButtonChange={
                            handleStringRadioButtonChange
                          }
                          radioButtonId={"SETTLEMENT"}
                          radioText="Settlement"
                        />
                      )}
                    </Grid>
                  )}
                  {viewName === "edit" && (
                    <Typography variant="body2">{caseType}</Typography>
                  )}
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
                        selectInsurer={getInsurer}
                        selectedValue={
                          selectedItems?.fk_document.length > 0
                            ? selectedItems.fk_document
                            : {}
                        }
                      />
                    </Grid>
                    <Grid item style={{ alignSelf: "center" }}>
                      <IconButton
                        size="small"
                        disabled={selectedItems?.fk_document.length <= 1}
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
                        handleSelect={handleItemsSelect}
                        displayValue="name"
                        placeholder="Choose Document Exclusion List"
                        selectionLimit={10}
                        module={"document"}
                        returnValue={"ALL"}
                        selectInsurer={getInsurer}
                        selectedValue={
                          // editData.length > 0 ? editData[0].document : {}

                          selectedItems?.fk_exc_document.length > 0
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
                        displayValue="name"
                        placeholder="Choose Documents to include"
                        selectionLimit={10}
                        module={"document"}
                        returnValue={"ALL"}
                        selectedValue={
                          // editData.length > 0
                          //   ? editData[0].defaultClinicalInclusionList
                          //   : {}

                          selectedItems?.fk_clinical_inc_document.length > 0
                            ? selectedItems.fk_clinical_inc_document
                            : {}
                        }
                        selectInsurer={getInsurer}
                      />
                    </Grid>
                    <Grid item style={{ alignSelf: "center" }}>
                      <IconButton
                        size="small"
                        disabled={
                          selectedItems?.fk_clinical_inc_document.length <= 1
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
                        selectionLimit={10}
                        module={"document"}
                        selectInsurer={getInsurer}
                        returnValue={"ALL"}
                        selectedValue={
                          // editData.length > 0
                          // ? editData[0].defaultClinicalExclusionList
                          // : {}

                          selectedItems?.fk_clinical_exc_document.length > 0
                            ? selectedItems.fk_clinical_exc_document
                            : {}
                        }
                      />
                    </Grid>
                    <Grid item style={{ alignSelf: "center" }}>
                      <IconButton
                        size="small"
                        disabled={
                          selectedItems?.fk_clinical_exc_document.length <= 1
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
                    editData={editData}
                    selectedItems={selectedItems}
                    handleListReorderClick={handleListReorderClick}
                    setSelectedItems={setSelectedItems}
                    fieldName={"procedureRule"}
                    type="PROCEDURERULE"
                    ruleExpanded={ruleExpanded}
                    selectInsurer={getInsurer}
                  />
                </Grid>
                <Grid item xs={12}>
                  <AddEditRules
                    headerRuleText={"Diagnosis Rule"}
                    setRulesConfigurationList={setDiagnosisRuleList}
                    rulesConfigurationList={diagnosisRuleList}
                    editData={editData}
                    selectedItems={selectedItems}
                    handleListReorderClick={handleListReorderClick}
                    setSelectedItems={setSelectedItems}
                    fieldName={"diagnosisRule"}
                    type="DIAGNOSISRULE"
                    ruleExpanded={ruleExpanded}
                    selectInsurer={getInsurer}
                  />
                </Grid>
                <Grid item xs={12}>
                  <AddEditRules
                    headerRuleText={"Document Rule"}
                    setRulesConfigurationList={setDocumentRuleList}
                    rulesConfigurationList={documentRuleList}
                    editData={editData}
                    selectedItems={selectedItems}
                    handleListReorderClick={handleListReorderClick}
                    setSelectedItems={setSelectedItems}
                    fieldName={"documentRule"}
                    type="DOCUMENTRULE"
                    ruleExpanded={ruleExpanded}
                    selectInsurer={getInsurer}
                  />
                </Grid>
                <Grid item xs={12}>
                  <AddEditRules
                    headerRuleText={"Clinical Terms Rule"}
                    setRulesConfigurationList={setClinicalTermsRuleList}
                    rulesConfigurationList={clinicalTermsRuleList}
                    editData={editData}
                    selectedItems={selectedItems}
                    handleListReorderClick={handleListReorderClick}
                    setSelectedItems={setSelectedItems}
                    fieldName={"clinicalTermsRule"}
                    type="CLINICALTERMSRULE"
                    ruleExpanded={ruleExpanded}
                    selectInsurer={getInsurer}
                  />
                </Grid>

                <Grid item>
                  {viewName !== "edit" && showCaseType === "" && (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={configCase}
                          onChange={handleConfigCaseDialogState}
                        />
                      }
                      label="Wanna configure other case type too ?"
                      labelPlacement="end"
                    />
                  )}
                </Grid>

                {createPreAuth === false && (
                  <Grid
                    item
                    lg={5}
                    md={7}
                    sm={10}
                    xs={12}
                    container
                    direction="row"
                    justify="space-between"
                    alignItems="center"
                    spacing={2}
                  >
                    <Grid item style={{ verticalAlign: "center" }}>
                      {viewName && (
                        <Link
                          onClick={confirmDelete}
                          style={{
                            textDecoration: "underline",
                            cursor: "pointer",
                          }}
                        >
                          {`Delete ${moduleName}`}
                        </Link>
                      )}
                    </Grid>
                    {notification === true && (
                      <Alert severity="success">{successMessage}</Alert>
                    )}
                    <Grid item>
                      <FormButton
                        buttonText={
                          configCase === true && caseDialog !== true
                            ? "Save and move Next"
                            : "Save"
                        }
                        type="submit"
                        disabled={
                          procedure && Object.keys(procedure).length > 0
                            ? false
                            : true
                        }
                      />
                    </Grid>
                  </Grid>
                )}
              </Grid>
            </form>
          )}
          {caseDialog === true && viewName !== "edit" && (
            <form onSubmit={handleSubmitCaseDialog}>
              <Grid item container direction="column" spacing={3}>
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
                      {procedure.procedure_group?.name || ""}
                    </Typography>
                  </Grid>
                )}
                <Grid item lg={5} md={7} sm={10} xs={12}>
                  <Typography variant="body1">Case Type :</Typography>
                  <Typography variant="body2">
                    {caseType === "PRE_AUTH" ? "Settlement" : "Pre-AUTH"}
                  </Typography>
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
                        handleSelect={handleItemsSelect}
                        displayValue="name"
                        placeholder="Choose Document Exclusion List"
                        selectionLimit={10}
                        module={"document"}
                        returnValue={"ALL"}
                        selectedValue={
                          // editData.length > 0 ? editData[0].document : {}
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
                        displayValue="name"
                        placeholder="Choose Documents to include"
                        selectionLimit={10}
                        module={"document"}
                        returnValue={"ALL"}
                        selectedValue={
                          // editData.length > 0
                          //   ? editData[0].defaultClinicalInclusionList
                          //   : {}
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
                    editData={editData}
                    selectedItems={selectedItems}
                    handleListReorderClick={handleListReorderClick}
                    setSelectedItems={setSelectedItems}
                    fieldName={"procedureRule"}
                    type="PROCEDURERULE"
                    ruleExpanded={ruleExpanded}
                  />
                </Grid>
                <Grid item xs={12}>
                  <AddEditRules
                    headerRuleText={"Diagnosis Rule"}
                    setRulesConfigurationList={setDiagnosisRuleList}
                    rulesConfigurationList={diagnosisRuleList}
                    editData={editData}
                    selectedItems={selectedItems}
                    handleListReorderClick={handleListReorderClick}
                    setSelectedItems={setSelectedItems}
                    fieldName={"diagnosisRule"}
                    type="DIAGNOSISRULE"
                    ruleExpanded={ruleExpanded}
                  />
                </Grid>
                <Grid item xs={12}>
                  <AddEditRules
                    headerRuleText={"Document Rule"}
                    setRulesConfigurationList={setDocumentRuleList}
                    rulesConfigurationList={documentRuleList}
                    editData={editData}
                    selectedItems={selectedItems}
                    handleListReorderClick={handleListReorderClick}
                    setSelectedItems={setSelectedItems}
                    fieldName={"documentRule"}
                    type="DOCUMENTRULE"
                    ruleExpanded={ruleExpanded}
                  />
                </Grid>
                <Grid item xs={12}>
                  <AddEditRules
                    headerRuleText={"Clinical Terms Rule"}
                    setRulesConfigurationList={setClinicalTermsRuleList}
                    rulesConfigurationList={clinicalTermsRuleList}
                    editData={editData}
                    selectedItems={selectedItems}
                    handleListReorderClick={handleListReorderClick}
                    setSelectedItems={setSelectedItems}
                    fieldName={"clinicalTermsRule"}
                    type="CLINICALTERMSRULE"
                    ruleExpanded={ruleExpanded}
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
                  justify="space-between"
                  alignItems="center"
                  spacing={2}
                >
                  <Grid item>
                    <FormButton
                      buttonText={"Save"}
                      type="submit"
                      disabled={
                        procedure && Object.keys(procedure).length > 0
                          ? false
                          : true
                      }
                    />
                  </Grid>
                </Grid>
              </Grid>
            </form>
          )}
          {viewName === "edit" &&
            caseType === "SETTLEMENT" &&
            showCaseType !== "true" && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={createPreAuth}
                    onChange={handleCreatePreAuth}
                  />
                }
                label="Wanna configure preauth case type too ?"
                labelPlacement="end"
              />
            )}
        </Paper>
      </Grid>

      <DeleteDialog
        openDialog={openDialog}
        setOpenDialog={setOpenDialog}
        handleConfirm={handleDelete}
      />
      <FormDialog
        openDialog={saveOtherType}
        setOpenDialog={setSaveOtherType}
        setSubmitProtocol={setSubmitProtocol}
        buttonText={["Yes", "No"]}
        handleButtonClick={changeOtherCaseType}
        displayText={`Do you want to change content for ${
          caseType === "SETTLEMENT" ? "preauth" : "settlement"
        }`}
      />
      <FormDialog
        openDialog={changeOtherCase}
        setOpenDialog={setChangeOtherCase}
        getInsurer={getInsurer}
        procedure={newProcedure}
        caseType={caseType === "SETTLEMENT" ? "PRE_AUTH" : "SETTLEMENT"}
        displayText={`Edit ${
          caseType === "SETTLEMENT" ? "preauth" : "settlement"
        } for ${procedure?.name}`}
        viewDataInComponent={"changeOtherCaseType"}
        protocolId={ruleId}
        setSubmitProtocol={setSubmitProtocol}
        otherCaseTypeConfiguration={{
          procedureRule: procedureRuleList,
          diagnosisRule: cloneDiagnosisRuleList,
          documentRule: cloneDocumentRuleList,
          clinicalTermsRule: cloneClinicalTermsRuleList,
          segregationDocumentTypes: documentSegregationData,
          clinicalAttributeKeywordList: clinicalAttributeData,
          proceduresList: proceduresData,
          diagnosisList: diagnosisData,
          evidenceList: evidenceData,
          drugsList: drugsData,
          tissuesList: tissuesData,
        }}
        modification_history={editData?.[0]?.modification_history}
        selectedItems={{
          fk_diagnosis: diagnosisData && diagnosisData.map((record) => record),
          fk_document:
            selectedItems.fk_document &&
            selectedItems.fk_document.map((record) => record),
          fk_tissue:
            selectedItems.fk_tissue &&
            selectedItems.fk_tissue.map((record) => record),
          fk_drug:
            selectedItems.fk_drug &&
            selectedItems.fk_drug.map((record) => record),
          fk_evidence: evidenceData && evidenceData.map((record) => record),
          fk_clinical_attribute:
            clinicalAttributeData &&
            clinicalAttributeData.map((record) => record),
          fk_exc_document:
            selectedItems.fk_exc_document &&
            selectedItems.fk_exc_document.map((record) => record),
          fk_clinical_inc_document:
            selectedItems.fk_clinical_inc_document &&
            selectedItems.fk_clinical_inc_document.map((record) => record),
          fk_clinical_exc_document:
            selectedItems.fk_clinical_exc_document &&
            selectedItems.fk_clinical_exc_document.map((record) => record),
        }}
      />
      <CreatePreAuthDialogue
        open={createPreAuth}
        setCreatePreAuth={setCreatePreAuth}
        procedure={newProcedure}
        getInsurer={getInsurer}
        preauthConfiguration={{
          procedureRule: procedureRuleList,
          diagnosisRule: diagnosisRuleList,
          documentRule: documentRuleList,
          clinicalTermsRule: clinicalTermsRuleList,
          segregationDocumentTypes: documentSegregationData,
          clinicalAttributeKeywordList: clinicalAttributeData,
          proceduresList: proceduresData,
          diagnosisList: diagnosisData,
          evidenceList: evidenceData,
          drugsList: drugsData,
          tissuesList: tissuesData,
        }}
        selectedItems={{
          fk_diagnosis: diagnosisData && diagnosisData.map((record) => record),
          fk_document:
            selectedItems.fk_document &&
            selectedItems.fk_document.map((record) => record),
          fk_tissue:
            selectedItems.fk_tissue &&
            selectedItems.fk_tissue.map((record) => record),
          fk_drug:
            selectedItems.fk_drug &&
            selectedItems.fk_drug.map((record) => record),
          fk_evidence:
            selectedItems.fk_evidence &&
            selectedItems.fk_evidence.map((record) => record),
          fk_clinical_attribute:
            clinicalAttributeData &&
            clinicalAttributeData.map((record) => record),
          fk_exc_document:
            selectedItems.fk_exc_document &&
            selectedItems.fk_exc_document.map((record) => record),
          fk_clinical_inc_document:
            selectedItems.fk_clinical_inc_document &&
            selectedItems.fk_clinical_inc_document.map((record) => record),
          fk_clinical_exc_document:
            selectedItems.fk_clinical_exc_document &&
            selectedItems.fk_clinical_exc_document.map((record) => record),
        }}
      />
      <ConfirmConfigDialogue open={configDialogue} />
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
export default AddEditProcedureMapping;

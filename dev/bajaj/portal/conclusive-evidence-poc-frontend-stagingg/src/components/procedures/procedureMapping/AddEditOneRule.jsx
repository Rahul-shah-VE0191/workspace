import React, { useEffect, useState, Fragment } from 'react';
import FormAutocomplete from '../../atoms/FormComponents/FormAutocomplete';
import BackButton from '../../atoms/FormComponents/BackButton';
import FormButton from '../../atoms/FormComponents/FormButton';
import FormMultiSelect from '../../atoms/FormComponents/FormMultiSelect';
import { Link, Paper, Typography, Grid } from '@material-ui/core';
import useApiFetch from '../../../hooks/useApiFetch';
import { useParams, useHistory } from 'react-router-dom';
import DeleteDialog from '../../atoms/CustomComponents/DeleteDialog';
import OverlayLoader from '../../atoms/CustomComponents/OverlayLoader';
import AddEditRules from './AddEditRules';
import { map, remove, pick, omit, uniq, xor, compact } from 'lodash';
import LowPriorityIcon from '@material-ui/icons/LowPriority';
import IconButton from '@material-ui/core/IconButton';
import CancelIcon from '@material-ui/icons/Cancel';
import FormDialog from '../../atoms/FormComponents/FormDialog';
import ViewMappings from './ViewMappings';
import ViewRules from './ViewRules';
import Style from './style';
import {
  CacheDispatchContext,
  CacheStateContext,
} from '../../../context/cache-context';
import { AuthContext } from '../../../context/auth-context';

function AddEditOneRule(props) {
  const apiFetch = useApiFetch();
  const classes = Style();
  const auth = React.useContext(AuthContext);
  const { ruleInfo, claimId, ruleView = '' } = props;
  const cacheDispatch = React.useContext(CacheDispatchContext);

  const { path = '', viewName = '', code = '' } = useParams();
  const history = useHistory();
  const [procedure, setProcedure] = React.useState({});
  const [procedureGroup, setProcedureGroup] = React.useState({});
  const [selectedData, setSelectedData] = React.useState([]);
  const [openFormDialog, setOpenFormDialog] = React.useState(false);
  const [dialogData, setDialogData] = React.useState([]);
  const [fieldData, setFieldData] = React.useState({});
  const [rulesLogic, setRulesLogic] = React.useState({});
  const [documentSegregationList, setDocumentSegregationList] = React.useState(
    []
  );
  const [editView, setEditView] = useState(false);
  const [selectedItems, setSelectedItems] = useState({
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
  const allRuleFieldList = [
    'procedureRule',
    'diagnosisRule',
    'documentRule',
    'clinicalTermsRule',
  ];

  const [fkExclusionDocument, setFkExclusionDocument] = useState({});
  const [editData, setEditData] = React.useState([]);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [caseType, setCaseType] = React.useState('');
  const [resetList, setResetList] = React.useState([]);
  const [ruleExpanded, setRuleExpanded] = React.useState([]);
  
  const [procedureRuleList, setProcedureRuleList] = useState([
    { id: 1, level: 1, parentId: '1' },
  ]);
  const [diagnosisRuleList, setDiagnosisRuleList] = useState([
    { id: 1, level: 1, parentId: '1' },
  ]);
  const [documentRuleList, setDocumentRuleList] = useState([
    { id: 1, level: 1, parentId: '1' },
  ]);
  const [clinicalTermsRuleList, setClinicalTermsRuleList] = useState([
    { id: 1, level: 1, parentId: '1' },
  ]);
  const [rulesConfigurationList, setRulesConfigurationList] = useState([
    { id: 1, level: 1, parentId: '1' },
  ]);
  const [newRulesConfigurationList, setNewRulesConfigurationList] = useState([
    { id: 1, level: 1, parentId: '1' },
  ]);
  const [newQueryConfigurationList, setNewQueryConfigurationList] = useState([
    { id: 1, level: 1, parentId: '1' },
  ]);

  const moduleName = path ? path[0].toUpperCase() + path.slice(1) : '';
  const caseTypeData = [
    { id: 'PRE_AUTH', displayText: 'Pre Authorization' },
    { id: 'SETTLEMENT', displayText: 'Settlement' },
  ];

  const RULES_PARAMS = [
    'procedureRule',
    'diagnosisRule',
    'documentRule',
    'clinicalTermsRule',
  ];
  useEffect(() => {
    if (ruleInfo && ruleInfo.ruleId) {
      apiFetch(`/rules/${ruleInfo.ruleId}`)
        .then((data) => {
          
          setEditData([data]);
        })
        .catch((error) => {
          console.log('error', error);
        });
    }
  }, [ruleInfo]);

  useEffect(() => {
    procedure !== null &&
      Object.keys(procedure).length > 0 &&
      procedure &&
      procedure.procedure_group &&
      setProcedureGroup(procedure.procedure_group);
  }, [procedure]);

  useEffect(() => {
    editData.map((data) => {
      const items = {
        fk_diagnosis: data.diagnosis,
        //fk_document: data.document.map((record) => record.id),
        fk_document: data.document,
        fk_tissue: data.tissue,
        fk_drug: data.drug,
        fk_evidence: data.evidence,
        fk_clinical_attribute: data.clinicalAttributes,
        fk_exc_document: data.defaultDocumentExclusionList,
        fk_clinical_inc_document: data.defaultClinicalInclusionList,
        fk_clinical_exc_document: data.defaultClinicalExclusionList,
      };
      queryRuleConfig = data.query_rule;
      ruleConfig = data.rules_configuration;
      const queryConfigData = handleExtractionForUI(
        [data.query_rule],
        'query_rule'
      );
      setNewQueryConfigurationList(queryConfigData);
      RULES_PARAMS.map((ruleParam) => {
        if (ruleParam === 'procedureRule') {
          const procedureRuleConfigData = handleExtractionForUI(
            [data[ruleParam]],
            ruleParam
          );
          setProcedureRuleList(procedureRuleConfigData);
        } else if (ruleParam === 'diagnosisRule') {
          const diagnosisRuleConfigData = handleExtractionForUI(
            [data[ruleParam]],
            ruleParam
          );
          setDiagnosisRuleList(diagnosisRuleConfigData);
        } else if (ruleParam === 'documentRule') {
          const documentRuleConfigData = handleExtractionForUI(
            [data[ruleParam]],
            ruleParam
          );
          setDocumentRuleList(documentRuleConfigData);
        } else if (ruleParam === 'clinicalTermsRule') {
          const clinicalTermsConfigData = handleExtractionForUI(
            [data[ruleParam]],
            ruleParam
          );
          setClinicalTermsRuleList(clinicalTermsConfigData);
        }
      });

      const caseData = caseTypeData.find((type) => type.id === data.case_type);
      setCaseType(caseData);
      setSelectedItems({ ...selectedItems, ...items });
      setProcedure(data.procedures);
    });
  }, [editData, editView]);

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
        : db_statement_update(omit(rule, ['id', 'level', 'parentId']))
    );

    return newList && newList.length > 0 ? newList[0] : {};
  };

  const handleExtractionForUI = (rules, ruleParam) => {
    const newList = rules.map((rule, index) =>
      rule && rule.statements
        ? {
            id: 1,
            level: 1,
            parentId: '1',
            booleanOperator: rule.booleanOperator,
            statements: extractDataForUI(
              rule,
              {
                id: 1,
                level: 1,
                parentId: '1',
              },
              ruleParam
            ),
          }
        : { ...rule, ...{ id: 1, level: 1, parentId: '1' } }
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
      'valuesToFind',
      'documentExclusionList',
      'documentInclusionList',
    ];
    if ('valueToCompare' in statement) {
      statement['entityName'] = 'clinicalattribute';
      // Object.assign(statement,temp_statement)
      statement['valueToCompare'] =
        statement &&
        statement['valueToCompare'] &&
        statement['valueToCompare']['id']
          ? statement['valueToCompare'] && statement['valueToCompare']['id']
          : '';
      clinicalAttributeData = uniq([
        ...clinicalAttributeData,
        statement['valueToCompare'],
      ]);
    }
    statementKeys.map((key) => {
      if (statement && statement[key] && statement[key].length > 0) {
        let valueList = statement[key].map(
          (valueItem) => valueItem && valueItem.id
        );
        if (
          key === 'documentExclusionList' ||
          key === 'documentInclusionList' ||
          (statement.entityName === 'document' && key === 'valuesToFind')
        ) {
          if (valueList.length > 0) {
            const docList = xor(documentSegregationData, valueList);
            const docFinalList = compact(docList);
            if (docList.length > 0) {
              documentSegregationData = uniq([
                ...documentSegregationData,
                ...docFinalList,
              ]);
            }
          }
        }

        if (
          key === 'valuesToFind' &&
          statement &&
          statement.valuesToFind &&
          statement.valuesToFind.length > 0
        ) {
          if (statement.entityName === 'procedures') {
            proceduresData = uniq([...proceduresData, ...valueList]);
          } else if (statement.entityName === 'diagnoses') {
            diagnosisData = uniq([...diagnosisData, ...valueList]);
          } else if (statement.entityName === 'evidence') {
            evidenceData = uniq([...evidenceData, ...valueList]);
          } else if (statement.entityName === 'drugs') {
            drugsData = uniq([...drugsData, ...valueList]);
          } else if (statement.entityName === 'tissues') {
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
        typeof record === 'string' ? record : record.id
      ),
      fk_document: selectedItems.fk_document.map((record) =>
        typeof record === 'string' ? record : record.id
      ),
      fk_tissue: selectedItems.fk_tissue.map((record) =>
        typeof record === 'string' ? record : record.id
      ),
      fk_drug: selectedItems.fk_drug.map((record) =>
        typeof record === 'string' ? record : record.id
      ),
      fk_evidence: selectedItems.fk_evidence.map((record) =>
        typeof record === 'string' ? record : record.id
      ),
      fk_clinical_attribute: selectedItems.fk_clinical_attribute.map((record) =>
        typeof record === 'string' ? record : record.id
      ),
      fk_exc_document: selectedItems.fk_exc_document.map((record) =>
        typeof record === 'string' ? record : record.id
      ),
      fk_clinical_inc_document: selectedItems.fk_clinical_inc_document.map(
        (record) => (typeof record === 'string' ? record : record.id)
      ),
      fk_clinical_exc_document: selectedItems.fk_clinical_exc_document.map(
        (record) => (typeof record === 'string' ? record : record.id)
      ),
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const configurationData = {
      rules_configuration: ruleConfig,
      query_rule: queryRuleConfig,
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
      fk_procedure: procedure.id || '',
      case_type: caseType && caseType.id ? caseType.id : null,
      rule_template: rulesLogic && rulesLogic.ruleNo ? rulesLogic.ruleNo : '',
      ...selectedItemsData,
      ...configurationData,
    };
    //This component is used for rule edit in claims view page so making directly PUT request.
    // If it is resused  use props to make multiple http protocol
    // const urlPath =
    //   viewName && viewName === 'edit' ? `/rules/${code}` : `/rules`;
    const urlPath = `/rules/${ruleInfo.ruleId}`;
    const viewData = { method: 'PUT', data: JSON.stringify(data) };
    // viewName && viewName === 'edit'
    //   ? { method: 'PUT', data: JSON.stringify(data) }
    //   : JSON.stringify(data);
    console.log('data', data);
    apiFetch(`${urlPath}`, viewData)
      .then((result) => {
        history.push(`/claims/${claimId}`);
        props.handleCloseDialog();
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const confirmDelete = () => {
    setOpenDialog(true);
  };

  const handleDelete = (dataId) => {
    const data = { id: dataId };
    setLoading(true);
    apiFetch(`/${path}/${code}`, {
      method: 'DELETE',
      data: data,
    })
      .then((result) => {
        setLoading(false);
        history.push('/rules');
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const handleListReorderClick = (id, stateField, data = []) => {
    if (stateField === 'selectedItems') {
      setFieldData({ id: id, field: stateField });
      setDialogData(selectedItems[`${id}`]);
      setResetList(selectedItems[`${id}`]);
    } else if (stateField === 'data') {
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

  const handleCancelClick = () => {
    props.handleCloseDialog();
  };

  const handleSaveReorderData = (fieldInfo) => {
    if (fieldInfo && fieldInfo.field === 'selectedItems') {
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
    <Grid container direction='column' justify='flex-left'>
      <Grid item>
        <Grid item container direction='row' justify='space-between'>
          <Grid item>
            <Typography variant='subtitle1' style={{ fontWeight: 500 }}>
              {ruleInfo && ruleInfo.ruleData
                ? ruleInfo.ruleData.displayText
                : 'Protocols'}
            </Typography>
          </Grid>
          <Grid item>
            <Grid item container direction='row'>
              {ruleInfo && ruleInfo.ruleData && (
                <Fragment>
                  {editView == false
                    ? auth.state.organization === 'vitraya' && (
                        <Grid
                          item
                          onClick={() => setEditView(true)}
                          className={classes.linkText}
                        >
                          <Typography variant='caption'>Edit Rule</Typography>
                        </Grid>
                      )
                    : auth.state.organization === 'vitraya' && (
                        <Grid
                          item
                          onClick={() => setEditView(false)}
                          className={classes.linkText}
                        >
                          <Typography variant='caption'>View Rule</Typography>
                        </Grid>
                      )}
                </Fragment>
              )}
              <Grid item>
                <CancelIcon
                  color='disabled'
                  fontSize='small'
                  style={{ cursor: 'pointer', marginLeft: 10 }}
                  onClick={() => props.handleCloseDialog()}
                />
              </Grid>
            </Grid>
          </Grid>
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
          {editView === true ? (
            <form onSubmit={handleSubmit}>
              <Grid item container direction='column' spacing={3}>
                {ruleInfo.fieldName === 'procedureRule' && (
                  <Grid item xs={12}>
                    <AddEditRules
                      headerRuleText={'Procedure Rule'}
                      setRulesConfigurationList={setProcedureRuleList}
                      rulesConfigurationList={procedureRuleList}
                      editData={editData}
                      selectedItems={selectedItems}
                      handleListReorderClick={handleListReorderClick}
                      setSelectedItems={setSelectedItems}
                      fieldName={'procedureRule'}
                      type='PROCEDURERULE'
                      ruleExpanded={ruleExpanded}
                    />
                  </Grid>
                )}
                {ruleInfo.fieldName === 'diagnosisRule' && (
                  <Grid item xs={12}>
                    <AddEditRules
                      headerRuleText={'Diagnosis Rule'}
                      setRulesConfigurationList={setDiagnosisRuleList}
                      rulesConfigurationList={diagnosisRuleList}
                      editData={editData}
                      selectedItems={selectedItems}
                      handleListReorderClick={handleListReorderClick}
                      setSelectedItems={setSelectedItems}
                      fieldName={'diagnosisRule'}
                      type='DIAGNOSISRULE'
                      ruleExpanded={ruleExpanded}
                    />
                  </Grid>
                )}
                {ruleInfo.fieldName === 'documentRule' && (
                  <Grid item xs={12}>
                    <AddEditRules
                      headerRuleText={'Document Rule'}
                      setRulesConfigurationList={setDocumentRuleList}
                      rulesConfigurationList={documentRuleList}
                      editData={editData}
                      selectedItems={selectedItems}
                      handleListReorderClick={handleListReorderClick}
                      setSelectedItems={setSelectedItems}
                      fieldName={'documentRule'}
                      type='DOCUMENTRULE'
                      ruleExpanded={ruleExpanded}
                    />
                  </Grid>
                )}
                {ruleInfo.fieldName === 'clinicalTermsRule' && (
                  <Grid item xs={12}>
                    <AddEditRules
                      headerRuleText={'Clinical Terms Rule'}
                      setRulesConfigurationList={setClinicalTermsRuleList}
                      rulesConfigurationList={clinicalTermsRuleList}
                      editData={editData}
                      selectedItems={selectedItems}
                      handleListReorderClick={handleListReorderClick}
                      setSelectedItems={setSelectedItems}
                      fieldName={'clinicalTermsRule'}
                      type='CLINICALTERMSRULE'
                      ruleExpanded={ruleExpanded}
                    />
                  </Grid>
                )}

                <Grid
                  item
                  lg={5}
                  md={7}
                  sm={10}
                  xs={12}
                  container
                  direction='row'
                  justify='flex-end'
                  alignItems='center'
                  spacing={2}
                >
                  <Grid item>
                    <FormButton
                      buttonText='cancel'
                      color='disabled'
                      handleButtonClick={handleCancelClick}
                    />
                  </Grid>
                  <Grid item>
                    <FormButton
                      buttonText='Save'
                      type='submit'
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
          ) : ruleView === 'ALLRULE' ? (
            allRuleFieldList.map((ruleDataField) => (
              <ViewMappings
                editData={ruleInfo.claimData}
                field={ruleDataField}
              />
            ))
          ) : (
            <ViewRules
              editData={ruleInfo.claimData}
              fieldsDisabled={true}
              field={ruleInfo.fieldName}
            />
          )}
        </Paper>
      </Grid>
      <FormDialog
        openDialog={openFormDialog}
        setOpenDialog={setOpenFormDialog}
        buttonText={['Save', 'Close']}
        viewDataInComponent={'DisplayListText'}
        dialogData={dialogData}
        setDialogData={setDialogData}
        resetList={resetList}
        setResetList={setResetList}
        listHeader={`Reorder alias`}
        fieldData={fieldData}
        viewItem={dialogData}
        type={'displayListText'}
        handleClick={handleCloseFormDialog}
        handleButtonClick={handleSaveReorderData}
        fullWidth={true}
      />
      {loading === true && <OverlayLoader openLoader={loading} />}
    </Grid>
  );
}
export default AddEditOneRule;

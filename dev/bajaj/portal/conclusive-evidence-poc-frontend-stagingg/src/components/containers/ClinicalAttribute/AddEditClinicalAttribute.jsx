import React, { useEffect, useState, Fragment } from 'react';
import FormAutocomplete from '../../atoms/FormComponents/FormAutocomplete';
import BackButton from '../../atoms/FormComponents/BackButton';
import FormButton from '../../atoms/FormComponents/FormButton';
import FormMultiSelect from '../../atoms/FormComponents/FormMultiSelect';
import ListReorder from '../../atoms/CustomComponents/ListReorder';
import {
  extractOverridesValue,
  checkCanAddOverride,
  extractPatternOverrideForDB,
  extractPatternOverrideForView,
} from '../../../utils/helper';

import {
  Link,
  Paper,
  Typography,
  Grid,
  Button,
  Accordion,
  AccordionSummary,
  Divider,
  Checkbox,
} from '@material-ui/core';
import useApiFetch from '../../../hooks/useApiFetch';
import { useParams, useHistory } from 'react-router-dom';
import DeleteDialog from '../../atoms/CustomComponents/DeleteDialog';
import OverlayLoader from '../../atoms/CustomComponents/OverlayLoader';
//import DynamicAccordionAdd from '../../atoms/CustomComponents/DynamicAccordionAdd';
import OverrideListView from '../../atoms/CustomComponents/OverrideListView';
import OverrideComponent from '../../atoms/CustomComponents/OverrideComponent';
import PatternOverrideComponent from '../../atoms/CustomComponents/PatternOverrideComponent';
import PatternOverrideListView from '../../atoms/CustomComponents/PatternOverrideListView';
import TableComponent from '../../atoms/CustomComponents/TableComponent';
import FormTextField from '../../atoms/FormComponents/FormTextField';
import AddCircleIcon from '@material-ui/icons/AddCircle';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import CloseIcon from '@material-ui/icons/Close';
import red from '@material-ui/core/colors/red';
import Style from '../style';
import Moment from 'moment';

function AddEditClinicalAttribute() {
  const apiFetch = useApiFetch();
  const classes = Style();

  const { path = '', viewName = '', code = '' } = useParams();
  const history = useHistory();
  const [attributeName, setAttributeName] = useState('');
  const [aliasAddEditList, setAliasAddEditList] = React.useState([
    { alias: '', id: '0' },
  ]);
  const [valueType, setValueType] = React.useState({});

  const [isEnableAdd, setIsEnableAdd] = React.useState(false);
  const [focusFieldId, setFocusFieldId] = React.useState(false);

  const [selectedItems, setSelectedItems] = React.useState({
    fk_clinical_unit: [],
    hospitals: [],
    procedures: [],
    override_value: [],
    exclude_document_headers: [],
  });
  const [editData, setEditData] = React.useState([]);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [tabular, setTabular] = useState(false);
  const [lineFlag, setLineFlag] = useState(false);
  const [textValue, setTextValue] = useState('');
  const [lowerLimit, setLowerLimit] = useState(null);
  const [upperLimit, setUpperLimit] = useState(null);
  const [attrAliasVisibility, setAttrAliasVisibility] = useState(false);
  const [textValueList, setTextValueList] = React.useState([
    { id: 0, textValue: '', textValueAliasList: [{ id: 0, alias: '' }] },
  ]);
  const [error, setError] = useState(false);
  const [displayError, setDisplayError] = useState(false);
  // const [accordionOverrideList, setAccordionOverrideList] = useState([
  //   { id: 0, overrides: { hospitals: [], procedures: [], override_value: [] } },
  // ]);
  const [accordionOverrideList, setAccordionOverrideList] = useState([]);
  const [overrideData, setOverrideData] = useState([]);
  const [asyncOverrideData, setAsyncOverrideData] = useState({});
  const [openOverride, setOpenOverride] = useState(false);
  const [overrideEditData, setOverrideEditData] = useState({});
  const [overrideType, setOverrideType] = useState('CREATE');
  const [overrideSavedData, setOverrideSavedData] = useState([]);
  const [enableIndexEdit, setEnableIndexEdit] = React.useState('none');
  const [indexFieldValue, setIndexFieldValue] = React.useState('');
  const [undoRedoList, setUndoRedoList] = React.useState([]);
  const [undoRedoIndex, setUndoRedoIndex] = React.useState('none');
  const [resetList, setResetList] = React.useState([]);
  const [auditData, setAuditData] = React.useState([]);
  const [overridePath, setOverridePath] = React.useState('');
  const [patternOverrideList, setPatternOverrideList] = React.useState([]);

  const moduleName = 'Clinical Attribute';
  const valueTypeOptions = [
    { id: 1, name: 'Number', displayText: 'Number' },
    { id: 2, name: 'NumberRange', displayText: 'Number Range' },
    { id: 3, name: 'Text', displayText: 'Text' },
  ];

  useEffect(()=>{
      const role = JSON.parse(localStorage.getItem('role'))
      if(role !== 'super_user'){
        const basePath = process.env.REACT_APP_BASE_URL;
        const redirectPath = '/apps/cev-ui/v0.3.0/claims';
        window.location.href = `${basePath}${redirectPath}`
      }
    },[])

  useEffect(() => {
    if (viewName && viewName !== '') {
      apiFetch(`/${path}/${code}?audit=True`)
        .then((data) => {
          setEditData([data]);
        })
        .catch((error) => {
          console.log('error', error);
        });
    }
  }, [viewName]);

  useEffect(() => {
    if (selectedItems) {
      if (
        (selectedItems.hospitals && selectedItems.hospitals.length > 0) ||
        (selectedItems.procedures && selectedItems.procedures.length > 0)
      ) {
        if (
          !selectedItems.override_value ||
          selectedItems.override_value.length <= 0
        ) {
          setError(true);
        } else {
          setError(false);
        }
      } else {
        setError(false);
      }
    }
  }, [selectedItems]);

  useEffect(() => {
    let aliaslist = [];
    editData.map((data) => {
      const filType = valueTypeOptions.filter(
        (type) => type.name.toLowerCase() === data.value_type.toLowerCase()
      );
      setAttributeName(data.name);
      setValueType(filType[0] || {});
      setTabular(data.tabular);
      setLineFlag(data.distributed_attribute_value);
      data && data.alias && data.alias.length > 0
        ? data.alias.map((alias, i) => {
            aliaslist.push({ alias: alias, id: i });
            if (data.alias.length - 1 === i)
              aliaslist.push({ alias: '', id: i + 1 });
          })
        : aliaslist.push({ alias: '', id: 1 });

      setAliasAddEditList(aliaslist);
      setResetList(data.alias || []);

      //NOTE:Overrides value comes as procedurecodes, hospital codes and document name.
      //Multiselect does not know which value because it needs id and entire set of data
      // SO fetching from db and resetting value for overrides.
      data &&
        data.override_message &&
        data.override_message.length > 0 &&
        setDisplayError(true);
      const fetchList = ['hospitals', 'procedures', 'document', 'document'];
      const fetchValue = [
        'hospitals',
        'procedures',
        'override_value',
        'exclude_document_headers',
      ];
      const filterBy = ['hospital_code', 'procedure_code', 'name', 'name'];
      const listItems =
        data &&
        data.overrides &&
        data.overrides.map((item, index) => {
          return { id: index, overrides: { ...item } };
        });

      setAccordionOverrideList(listItems || []);
      setOverrideSavedData(listItems || []);

      const patternItems =
        data && data.patternOverridesForValues
          ? data.patternOverridesForValues
          : [];

      setPatternOverrideList(extractPatternOverrideForView(patternItems));

      const items = {
        fk_clinical_unit: data.fk_clinical_unit.map((record) => record.id),
      };

      setSelectedItems({
        ...selectedItems,
        ...items,
      });
      if (data.number_range) {
        if (
          data &&
          data.number_range &&
          data.number_range.lower_limit !== null
        ) {
          setLowerLimit(Number(data.number_range.lower_limit));
        }
        if (
          data &&
          data.number_range &&
          data.number_range.upper_limit !== null
        ) {
          setUpperLimit(data.number_range.upper_limit);
        }
      }
      const textValueAliasEditList =
        data && data.text_possible_values
          ? createTextValueAliasEditList(data.text_possible_values)
          : [
              {
                id: 0,
                textValue: '',
                textValueAliasList: [{ id: 0, alias: '' }],
              },
            ];
      setTextValueList(textValueAliasEditList);

      const maxDate =
        data &&
        data.audit_trail &&
        data.audit_trail != null &&
        data.audit_trail != undefined &&
        data.audit_trail.length > 0 &&
        data.audit_trail.reduce(function (a, b) {
          return Moment(a.last_modified_on).isAfter(Moment(b.last_modified_on))
            ? a
            : b;
        });

      setAuditData(maxDate);
    });
  }, [editData]);

  useEffect(() => {
    const enable = aliasAddEditList.some(
      (item) => item && item.alias && item.alias.length <= 0
    );
    setIsEnableAdd(!enable);
  }, [aliasAddEditList]);

  const createTextValueAliasEditList = (textValue) => {
    let textValEditList = [];
    textValue.map((txtVal, i) => {
      let aliasEditList = [];
      txtVal && txtVal.text_value_alias && txtVal.text_value_alias.length > 0
        ? txtVal.text_value_alias.map((alias, i) => {
            aliasEditList = [...aliasEditList, { id: i, alias: alias }];
          })
        : (aliasEditList = [...aliasEditList, { id: 0, alias: '' }]);
      textValEditList = [
        ...textValEditList,
        {
          id: i,
          textValue: txtVal.text_value,
          textValueAliasList: aliasEditList,
        },
      ];
    });
    return textValEditList;
  };

  const handleItemsSelect = (items) => {
    setSelectedItems({ ...selectedItems, ...items });
  };

  const handleAddAlias = (value, id) => {
    const addEditAlias = { alias: value, id: `${id}` };
    const list = aliasAddEditList.map((alist, i) =>
      alist.id === id ? { ...alist, ...addEditAlias } : alist
    );
    setAliasAddEditList(list);
  };

  const handleDynamicAliasAdd = (targetId) => {
    const addNewAlias = { alias: '', id: `${targetId}` };
    const items = aliasAddEditList;
    items.splice(targetId, 0, addNewAlias);
    const result = items.map((item, index) => ({ ...item, id: index }));
    setFocusFieldId(`alias_${targetId}`);
    setTimeout(() => {
      document.getElementById(`alias_${targetId}`) &&
        document.getElementById(`alias_${targetId}`).focus();
    }, 500);
    setAliasAddEditList(result);
  };

  const handleDeleteAlias = (id) => {
    const removeAlias = aliasAddEditList.filter((alist) => alist.id !== id);

    setAliasAddEditList(removeAlias);
  };
  const extractAliasAndValue = () => {
    let extractedArray = [];
    textValueList.map((txtVal) => {
      const filteredAlias = txtVal.textValueAliasList.filter(
        (item) => item.alias.length > 0
      );
      const alias =
        filteredAlias.length > 0 ? filteredAlias.map((item) => item.alias) : [];

      if (
        (txtVal && txtVal.textValue && txtVal.textValue.length > 0) ||
        alias.length > 0
      ) {
        extractedArray = [
          ...extractedArray,
          ...[{ text_value: txtVal.textValue, text_value_alias: alias }],
        ];
      }
      return;
    });
    return extractedArray;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const valueAliasArray = extractAliasAndValue();
    let range = {};
    if (lowerLimit !== null) {
      range = { ...range, lower_limit: lowerLimit };
    }
    if (upperLimit !== null) {
      range = { ...range, upper_limit: upperLimit };
    }
    let textValue = {};
    if (valueAliasArray.length > 0) {
      textValue = { text_possible_values: valueAliasArray };
    }
    const aliasList = aliasAddEditList
      .filter((alist) => alist.alias.length > 0)
      .map((list) => list.alias);

    const addOverrides = checkCanAddOverride(accordionOverrideList);

    const data = {
      name: attributeName,
      alias: aliasList,
      value_type: valueType && valueType.name ? valueType.name : '',

      tabular: tabular,
      distributed_attribute_value: lineFlag,
      fk_clinical_unit: selectedItems.fk_clinical_unit,
    };
    let finalData = { ...data };
    if (textValue && textValue.text_possible_values) {
      finalData = { ...finalData, ...textValue };
    }
    if (range.upper_limit || range.lower_limit) {
      finalData = { ...finalData, ...{ number_range: range } };
    }
    if (addOverrides === true) {
      finalData = {
        ...finalData,
        overrides: extractOverridesValue(accordionOverrideList, [
          'hospitals',
          'procedures',
          'override_value',
          'exclude_document_headers',
        ]),
      };
    }
    const patternOverrideData =
      extractPatternOverrideForDB(patternOverrideList);
    finalData = {
      ...finalData,
      patternOverridesForValues: patternOverrideData,
    };
    //console.log('finalData', finalData);
    const urlPath =
      viewName && viewName === 'edit' ? `/${path}/${code}` : `/${path}`;

    const viewData =
      viewName && viewName === 'edit'
        ? { method: 'PUT', data: JSON.stringify(finalData) }
        : JSON.stringify(finalData);

    apiFetch(`${urlPath}`, viewData)
      .then((result) => {
        history.push(`/clinicalAttribute`);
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

  const handleClickOverride = (e, value) => {
    e.preventDefault();
    setOpenOverride(true);
    setOverrideType('CREATE');
    setOverridePath(value);
    setOverrideEditData([]);
  };

  const extractErrorMessage = (message) => {
    let finalResult = '';
    message.map((textOrArray, index) => {
      if (typeof textOrArray === 'string') {
        let newString = '';
        if (message.length - 1 !== index) {
          newString = textOrArray;
        } else {
          const formattedDate = Moment(textOrArray).format(
            'YYYY-MM-DD, h:mm:ss a'
          );
          newString =
            formattedDate === 'Invalid date'
              ? textOrArray
              : `on ${formattedDate}`;
        }
        finalResult = finalResult + ' ' + newString;
      } else {
        let temp = textOrArray.join(', ');
        finalResult = finalResult + ' ' + temp;
      }
    });
    return finalResult;
  };

  return (
    <Grid container direction='column' justify='center'>
      <Grid item container direction='row' justify='space-between'>
        <Grid item>
          <Grid item container direction='row'>
            <Grid item>
              <BackButton />
            </Grid>
            <Grid item style={{ marginLeft: 30, verticalAlign: 'center' }}>
              <Typography variant='h6'>
                {`${
                  viewName && viewName !== '' ? 'Edit' : 'Create'
                }  ${moduleName}`}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
        {auditData &&
          auditData !== null &&
          auditData !== undefined &&
          auditData.last_modified_on && (
            <Grid item>
              <Typography
                variant='caption'
                display='inline'
                style={{ fontStyle: 'italic' }}
              >{`Last Updated By: ${
                auditData && auditData.last_modified_by
              },  `}</Typography>

              <Typography
                variant='caption'
                display='inline'
                style={{ fontStyle: 'italic' }}
              >{`on: ${
                auditData &&
                auditData.last_modified_on &&
                Moment(auditData.last_modified_on).format(
                  'YYYY-MM-DD, h:mm:ss a'
                )
              } `}</Typography>
            </Grid>
          )}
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
          <form onSubmit={handleSubmit}>
            <Grid item container direction='column'>
              <Grid
                item
                lg={6}
                md={8}
                sm={10}
                xs={12}
                style={{ marginBottom: 10 }}
              >
                <Typography
                  variant='body2'
                  className={classes.textFormatHeader}
                  gutterBottom
                >
                  Name*
                </Typography>
                <FormTextField
                  id='attributeName'
                  placeholder='Enter attribute name'
                  inputValue={attributeName}
                  setInputValue={setAttributeName}
                />
              </Grid>
              <Grid item>
                <Typography
                  variant='subtitle1'
                  style={{
                    color: '#304ffe',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    paddingBottom: 5,
                  }}
                  onClick={() => setAttrAliasVisibility(!attrAliasVisibility)}
                >
                  {`${
                    attrAliasVisibility === true
                      ? 'Hide'
                      : viewName && viewName === 'edit'
                      ? 'Edit'
                      : 'Add'
                  }`}{' '}
                  Alias
                </Typography>
              </Grid>
              <Grid
                item
                lg={7}
                md={8}
                sm={10}
                xs={12}
                container
                style={{ marginBottom: 10 }}
              >
                {attrAliasVisibility === true && (
                  <ListReorder
                    aliasAddEditList={aliasAddEditList}
                    setAliasAddEditList={setAliasAddEditList}
                    resetList={resetList}
                    setResetList={setResetList}
                    listHeader={'Attribute Alias*'}
                    focusFieldId={focusFieldId}
                    handleAddAlias={handleAddAlias}
                    isEnableAdd={isEnableAdd}
                    handleDynamicAliasAdd={handleDynamicAliasAdd}
                    handleDeleteAlias={handleDeleteAlias}
                    disabled={false}
                  />
                )}
              </Grid>
              <Grid item xs={12} style={{ marginTop: 10, marginBottom: 10 }}>
                <Divider classes={{ root: classes.divider }} />
              </Grid>
              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                style={{ marginBottom: 10 }}
              >
                <Typography
                  variant='body2'
                  className={classes.textFormatHeader}
                  gutterBottom
                >
                  Value Type*
                </Typography>
                <FormAutocomplete
                  id='valueType'
                  module='attributeMapping'
                  setSelectedData={setValueType}
                  optionList={valueTypeOptions}
                  displayValue={'displayText'}
                  disabled={false}
                  selectedValue={editData.length > 0 ? valueType : {}}
                />
              </Grid>
              {valueType &&
                valueType.name &&
                (valueType.name.toUpperCase() === 'NUMBERRANGE' ||
                  valueType.name.toUpperCase() === 'NUMBER') && (
                  <Grid
                    item
                    lg={5}
                    md={7}
                    sm={10}
                    xs={12}
                    style={{ marginBottom: 10 }}
                  >
                    <DisplayNumberComponent
                      upperLimit={upperLimit}
                      lowerLimit={lowerLimit}
                      setUpperLimit={setUpperLimit}
                      setLowerLimit={setLowerLimit}
                    />
                  </Grid>
                )}
              {valueType &&
                valueType.name &&
                valueType.name.toUpperCase() === 'TEXT' && (
                  <Grid item xs={12} style={{ marginBottom: 10 }}>
                    <DisplayTextComponent
                      textValueList={textValueList}
                      setTextValueList={setTextValueList}
                    />
                  </Grid>
                )}

              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                style={{ marginBottom: 10 }}
              >
                <Typography
                  variant='body2'
                  className={classes.textFormatHeader}
                  gutterBottom
                >
                  Test unit
                </Typography>

                <FormMultiSelect
                  id='fk_clinical_unit'
                  handleSelect={handleItemsSelect}
                  displayValue='name'
                  placeholder='Choose Test Unit'
                  selectionLimit={10}
                  module={'clinicalUnit'}
                  selectedValue={
                    editData.length > 0 ? editData[0].fk_clinical_unit : {}
                  }
                />
              </Grid>
              
              <Grid item>
                
                {openOverride === true &&
                  overridePath === 'patternOverride' && (
                    <PatternOverrideComponent
                      openOverride={openOverride}
                      setOpenOverride={setOpenOverride}
                      setPatternOverrideList={setPatternOverrideList}
                      patternOverrideList={patternOverrideList}
                      type={overrideType}
                      overrideEditData={overrideEditData}
                      setOverrideType={setOverrideType}
                      setOverridePath={setOverridePath}
                    />
                  )}
              </Grid>

              {accordionOverrideList && accordionOverrideList.length > 0 && (
                <Grid item xs={12} container direction='column'>
                  
                  <Grid item xs={12}>
                    
                    <TableComponent
                      setOpenOverride={setOpenOverride}
                      setOverrideEditData={setOverrideEditData}
                      tableData={accordionOverrideList || []}
                      columnName={'documentOverride'}
                      setAccordionOverrideList={setAccordionOverrideList}
                      setOverrideSavedData={setOverrideSavedData}
                      setOverrideType={setOverrideType}
                      windowType={'documentPrecedence'}
                      setOverridePath={setOverridePath}
                      headerText={' Override Item'}
                    />
                  </Grid>
                </Grid>
              )}
              <Grid item xs={12} style={{ marginTop: 10, marginBottom: 10 }}>
                <Divider classes={{ root: classes.divider }} />
              </Grid>
              <Grid item>
                <Typography variant='subtitle1' gutterBottom>
                  To enable hospital specific pattern overrides
                </Typography>
              </Grid>
              <Grid item>
                <Button
                  variant='contained'
                  color={'primary'}
                  onClick={(e) => handleClickOverride(e, 'patternOverride')}
                  style={{ padding: 10, marginBottom: 10 }}
                >
                  Add Pattern override
                </Button>
              </Grid>

              {patternOverrideList && patternOverrideList.length > 0 && (
                <Fragment>
                  <Grid
                    item
                    xs={12}
                    style={{ marginTop: 10, marginBottom: 10, marginLeft: 5 }}
                  >
                    <Divider classes={{ root: classes.divider }} />
                  </Grid>
                  <Grid item xs={12}>
                   
                    <TableComponent
                      tableData={patternOverrideList || []}
                      setAccordionOverrideList={setPatternOverrideList}
                      setOverrideType={setOverrideType}
                      setOpenOverride={setOpenOverride}
                      setOverrideEditData={setOverrideEditData}
                      setOverridePath={setOverridePath}
                      columnName={'patternOverride'}
                      //setOverrideSavedData={setOverrideSavedData}
                      windowType={'patternOverride'}
                      headerText={' Pattern Override Item'}
                    />
                  </Grid>
                </Fragment>
              )}
              <Grid
                item
                xs={12}
                style={{ marginTop: 10, marginBottom: 10, marginLeft: 5 }}
              >
                <Divider classes={{ root: classes.divider }} />
              </Grid>
              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                container
                direction='column'
                style={{ marginBottom: 10 }}
              >
                <Grid item style={{ paddingRight: 20 }}>
                  <Checkbox
                    checked={tabular}
                    color='primary'
                    onChange={() => setTabular(!tabular)}
                    inputProps={{ 'aria-label': 'primary checkbox' }}
                  />
                  <Typography variant='subtitle2' display='inline'>
                    Tabular
                  </Typography>
                </Grid>
                <Grid item>
                  <Checkbox
                    checked={lineFlag}
                    color='primary'
                    onChange={() => setLineFlag(!lineFlag)}
                    inputProps={{ 'aria-label': 'primary checkbox' }}
                  />
                  <Typography variant='subtitle2' display='inline'>
                    Distributed Attribute Value
                  </Typography>
                </Grid>
              </Grid>

              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                container
                direction='row'
                justify='space-between'
                alignItems='center'
                spacing={2}
              >
                <Grid item style={{ verticalAlign: 'center' }}>
                  {viewName && (
                    <Link
                      onClick={confirmDelete}
                      style={{ textDecoration: 'underline', cursor: 'pointer' }}
                    >
                      {`Delete ${moduleName}`}
                    </Link>
                  )}
                </Grid>
                <Grid item>
                  <FormButton
                    buttonText='Save'
                    type='submit'
                    disabled={
                      attributeName === '' ||
                      (attributeName && attributeName.length <= 0) ||
                      (valueType && !valueType.name) ||
                      valueType === null ||
                      error === true
                    }
                  />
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
      {loading === true && <OverlayLoader openLoader={loading} />}
    </Grid>
  );
}
export default AddEditClinicalAttribute;

function DisplayNumberComponent(props) {
  const { lowerLimit, upperLimit, setLowerLimit, setUpperLimit } = props;
  const classes = Style();
  return (
    <Grid item xs container direction='row' spacing={1}>
      <Grid item xs={6}>
        <Typography
          variant='body2'
          className={classes.textFormatHeader}
          gutterBottom
          style={{ marginLeft: 5 }}
        >
          Lower Limit
        </Typography>
        <FormTextField
          id='lowerLimit'
          placeholder='Enter Number'
          inputValue={lowerLimit}
          setInputValue={setLowerLimit}
        />
      </Grid>
      <Grid item xs={6}>
        <Typography
          variant='body2'
          className={classes.textFormatHeader}
          gutterBottom
          style={{ marginLeft: 5 }}
        >
          Upper Limit
        </Typography>
        <FormTextField
          id='upperLimit'
          placeholder='Enter Number'
          inputValue={upperLimit}
          setInputValue={setUpperLimit}
        />
      </Grid>
    </Grid>
  );
}
function DisplayTextComponent(props) {
  const classes = Style();
  const { textValueList, setTextValueList } = props;
  const [expanded, setExpanded] = React.useState(false);
  const [aliasColumnDisplay, setAliasColumnDisplay] = useState('flex');
  const [focusFieldId, setFocusFieldId] = useState('textValueAlias_0_0');
  const [selectedRows, setSelectedRows] = useState([]);

  const handleTextValueAdd = () => {
    const itemId =
      (textValueList && textValueList.length > 0
        ? textValueList[textValueList.length - 1].id
        : 0) || 0;
    const addNewField = {
      id: itemId + 1,
      textValue: '',
      textValueAliasList: [{ id: 0, alias: '' }],
    };
    setTextValueList([...textValueList, addNewField]);
  };
  const handleTextValueDelete = () => {
    let filteredTextVal = textValueList;
    const x = selectedRows.map((id) => {
      filteredTextVal = filteredTextVal.filter((txtVal) => txtVal.id !== id);
      return;
    });

    setTextValueList(filteredTextVal);
  };

  const handleSetInputValue = (value, uid, event, fieldName) => {
    const textValField = textValueList.map((item) =>
      item.id === uid ? { ...item, textValue: value } : item
    );
    // setTextValueList([...textValueList, { ...textValField, textValue: value }]);
    setTextValueList(textValField);
  };

  const handleNewInputAliasAdd = (id, tid, index) => {
    const aliasListItem = textValueList.find((txtVal) => txtVal.id == tid);
    const newAlias = {
      ...aliasListItem,
      textValueAliasList: [
        ...aliasListItem.textValueAliasList,
        { id: id, alias: '' },
      ],
    };
    const updatedList = textValueList.map((item) =>
      item.id === newAlias.id ? newAlias : item
    );
    setExpanded(`panel${index}`);
    setFocusFieldId(`textValueAlias_${tid}_${id}`);
    setTextValueList(updatedList);
  };

  const handleInputAliasAdd = (value, uid, event, fieldName, tid) => {
    const aliasListItem = textValueList.find((txtVal) => txtVal.id == tid);
    const newAliasList =
      aliasListItem &&
      aliasListItem.textValueAliasList &&
      aliasListItem.textValueAliasList.map((item) =>
        item.id === uid ? { ...item, alias: value } : item
      );

    const newAlias = {
      ...aliasListItem,
      textValueAliasList: newAliasList,
    };
    const updatedList = textValueList.map((item) =>
      item.id === newAlias.id ? { ...item, ...newAlias } : item
    );

    setTextValueList(updatedList);
  };
  const handleDeleteAlias = (tid, id) => {
    const aliasListItem = textValueList.find((txtVal) => txtVal.id == tid);

    const filteredAlias = aliasListItem.textValueAliasList.filter(
      (alias) => alias.id !== id
    );
    const newAlias = {
      ...aliasListItem,
      textValueAliasList: filteredAlias,
    };

    const updatedList = textValueList.map((item) =>
      item.id === newAlias.id ? { ...item, ...newAlias } : item
    );
    setTextValueList(updatedList);
  };
  const handleChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
    const displayValue = aliasColumnDisplay === 'flex' ? 'none' : 'flex';
    setAliasColumnDisplay(displayValue);
  };

  const handleCheckboxClick = (id) => {
    const selectedList = selectedRows.includes(id)
      ? selectedRows.filter((row) => row !== id)
      : [...selectedRows, id];
    setSelectedRows(selectedList);
  };
  return (
    <Grid item container direction='column'>
      <Grid
        item
        lg={5}
        md={7}
        sm={10}
        xs={12}
        container
        direction='row'
        justify='space-between'
      >
        <Grid item style={{ marginBottom: 10 }}>
          <Typography variant='subtitle1'>
            Add text value and its aliases
          </Typography>
        </Grid>
        <Grid item>
          <Typography
            variant='subtitle2'
            className={classes.linkText}
            onClick={handleTextValueAdd}
            display='inline'
          >
            Add
          </Typography>
          <Typography
            variant='subtitle2'
            className={classes.linkText}
            onClick={handleTextValueDelete}
            display='inline'
            style={{ marginLeft: 10 }}
          >
            Delete
          </Typography>
        </Grid>
      </Grid>
      <Grid item>
        {textValueList.map((txtVal, index) => {
          const aliasCount =
            txtVal &&
            txtVal.textValueAliasList &&
            txtVal.textValueAliasList.filter(
              (aliaslist) => aliaslist.alias.length > 0
            );
          return (
            <Accordion
              expanded={expanded === `panel${index}`}
              onChange={handleChange(`panel${index}`)}
              key={`accordion_${index}`}
              classes={{
                root: classes.accordionStyle,
              }}
            >
              <Grid item xs container direction='row'>
                <Grid
                  item
                  style={{
                    marginTop: `${
                      expanded === `panel${index}` ? '26px' : '16px'
                    }`,
                  }}
                >
                  <Checkbox
                    id={txtVal.id}
                    checked={selectedRows.includes(txtVal.id)}
                    color='primary'
                    onChange={() => handleCheckboxClick(txtVal.id)}
                    inputProps={{ 'aria-label': 'primary checkbox' }}
                  />
                </Grid>
                <Grid item xs={4}>
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls='panel1bh-content'
                    id={`panel${index}-header`}
                    classes={{
                      root: classes.accordionSummaryStyle,
                    }}
                  >
                    <FormTextField
                      uid={txtVal.id}
                      id={`textValue_${index}`}
                      fieldName='textValue'
                      placeholder='Enter Text Value'
                      inputValue={txtVal.textValue}
                      setInputValue={handleSetInputValue}
                      dynamicField={true}
                    />
                  </AccordionSummary>
                </Grid>
                <Grid item xs>
                  <Grid
                    item
                    xs
                    container
                    direction='row'
                    spacing={2}
                    className={classes.secondaryHeading}
                  >
                    <Grid item xs={12} style={{ marginTop: 13 }}>
                      <Grid item container direction='row' spacing={1}>
                        {txtVal &&
                          txtVal.textValueAliasList &&
                          txtVal.textValueAliasList.map((item, i) => {
                            return (
                              <Grid
                                item
                                key={`Alias_${i}`}
                                style={{
                                  display: `${
                                    expanded === `panel${index}`
                                      ? 'flex'
                                      : i === 0 || i === 1
                                      ? 'flex'
                                      : 'none'
                                  }`,
                                }}
                              >
                                <Grid
                                  item
                                  container
                                  direction='row'
                                  spacing={1}
                                >
                                  <Grid item>
                                    <FormTextField
                                      uid={item.id}
                                      tid={txtVal.id}
                                      id={`textValueAlias_${txtVal.id}_${item.id}`}
                                      placeholder='Enter text value alias'
                                      inputValue={item.alias}
                                      fieldName='textAlias'
                                      setInputValue={handleInputAliasAdd}
                                      focusFieldId={focusFieldId}
                                      handleEnter={() =>
                                        handleNewInputAliasAdd(
                                          Number(item.id) + 1,
                                          txtVal.id,
                                          index
                                        )
                                      }
                                      dynamicField={true}
                                    />
                                  </Grid>
                                  <Grid item style={{ marginTop: 15 }}>
                                    {txtVal &&
                                    txtVal.textValueAliasList &&
                                    txtVal.textValueAliasList.length - 1 ===
                                      i ? (
                                      <AddCircleIcon
                                        color={`${
                                          item.alias.length > 0
                                            ? 'primary'
                                            : 'disabled'
                                        }`}
                                        onClick={() =>
                                          item.alias.length > 0 &&
                                          handleNewInputAliasAdd(
                                            Number(item.id) + 1,
                                            txtVal.id,
                                            index
                                          )
                                        }
                                      />
                                    ) : (
                                      <CloseIcon
                                        style={{ color: red[500] }}
                                        onClick={() =>
                                          handleDeleteAlias(txtVal.id, item.id)
                                        }
                                      />
                                    )}
                                  </Grid>
                                </Grid>
                              </Grid>
                            );
                          })}
                        <Typography
                          variant='body2'
                          style={{ marginTop: 20, marginLeft: 10 }}
                        >
                          {txtVal &&
                          txtVal.textValueAliasList &&
                          expanded !== `panel${index}` &&
                          txtVal.textValueAliasList.length > 2
                            ? `+ ${txtVal.textValueAliasList.length - 2}`
                            : ''}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Accordion>
          );
        })}
      </Grid>
    </Grid>
  );
}

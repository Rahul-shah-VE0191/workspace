import React, { Fragment, useEffect } from 'react';

import {
  Link,
  Paper,
  Grid,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  Typography,
  Checkbox,
  Button,
  Chip,
  Card,
} from '@material-ui/core';
import useApiFetch from '../../../hooks/useApiFetch';
import { useParams, useHistory } from 'react-router-dom';
import ListReorder from '../../atoms/CustomComponents/ListReorder';
import DynamicCardDisplay from '../../atoms/CustomComponents/DynamicCardDisplay';
import { extractToArrayOfArrayObjectsWithId } from '../../../utils/helper';
import FormTextField from '../../atoms/FormComponents/FormTextField';
import FormAutocomplete from '../../atoms/FormComponents/FormAutocomplete';
import { map, compact, filter, size, mapKeys, merge, find } from 'lodash';
import Style from '../style';

function DoctypeConfigurationForm(props) {
  const { path = '', viewName = '', code = '' } = useParams();
  const {
    editData = [],
    documentList,
    editDocumentData,
    hospitalCodeList,
  } = props;
  const apiFetch = useApiFetch();
  const classes = Style();
  const history = useHistory();
  const [docgroupName, setDocgroupName] = React.useState({});
  const [open, setOpen] = React.useState(false);

  const [beginAliasAddEditList, setBeginAliasAddEditList] = React.useState([
    { id: 0, list: [{ alias: '', id: '0' }] },
  ]);
  const [endAliasAddEditList, setEndAliasAddEditList] = React.useState([
    { id: 0, list: [{ alias: '', id: '0' }] },
  ]);

  const [beginExclusionBody, setBeginExclusionBody] = React.useState([
    { id: 0, list: [{ text: '', id: 0 }] },
  ]);

  const [beginExclusionHeader, setBeginExclusionHeader] = React.useState([
    { id: 0, list: [{ text: '', id: 0 }] },
  ]);
  const [beginInclusionBody, setBeginInclusionBody] = React.useState([
    { id: 0, list: [{ text: '', id: 0 }] },
  ]);
  const [beginInclusionHeader, setBeginInclusionHeader] = React.useState([
    { id: 0, list: [{ text: '', id: 0 }] },
  ]);
  const [endExclusionBody, setEndExclusionBody] = React.useState([
    { id: 0, list: [{ text: '', id: 0 }] },
  ]);

  const [endExclusionHeader, setEndExclusionHeader] = React.useState([
    { id: 0, list: [{ text: '', id: 0 }] },
  ]);
  const [endInclusionBody, setEndInclusionBody] = React.useState([
    { id: 0, list: [{ text: '', id: 0 }] },
  ]);
  const [endInclusionHeader, setEndInclusionHeader] = React.useState([
    { id: 0, list: [{ text: '', id: 0 }] },
  ]);
  const [subTotal, setSubTotal] = React.useState(false);
  const [total, setTotal] = React.useState(false);
  const [totalSpecialCharacter, setTotalSpecialCharacter] =
    React.useState(false);
  const [isEnableAdd, setIsEnableAdd] = React.useState(false);

  const [focusFieldId, setFocusFieldId] = React.useState({
    beginAlias: '',
    endAlias: '',
  });

  const [beginResetList, setBeginResetList] = React.useState([]);
  const [endResetList, setEndResetList] = React.useState([]);
  const [topThreshold, setTopThreshold] = React.useState();

  useEffect(() => {
    setOpen(props.openDialog);
  }, [props.openDialog]);

  useEffect(() => {
    if (
      editData &&
      editData.length > 0 &&
      (props.addConfigType === 'edit' || props.type === 'VIEW')
    ) {
      editData.map((docData) => {
        const data =
          docData && docData.docgroupConfig_id[editDocumentData.name];
        setDocgroupName(editDocumentData);
        data &&
          data.top_threshold &&
          setTopThreshold(Number(data.top_threshold));

        const beginAliasList = extractToArrayOfArrayObjectsWithId(
          data.begin_alias,
          'alias'
        );

        setBeginAliasAddEditList(beginAliasList);

        const endAliasList = extractToArrayOfArrayObjectsWithId(
          data.end_alias,
          'alias'
        );

        setEndAliasAddEditList(endAliasList);
        const endExBod = extractToArrayOfArrayObjectsWithId(
          data.begin_exclusion_body,
          'text'
        );

        setBeginExclusionBody(endExBod);
        setBeginExclusionHeader(
          extractToArrayOfArrayObjectsWithId(
            data.begin_exclusion_header,
            'text'
          )
        );
        setBeginInclusionBody(
          extractToArrayOfArrayObjectsWithId(data.begin_inclusion_body, 'text')
        );
        setBeginInclusionHeader(
          extractToArrayOfArrayObjectsWithId(
            data.begin_inclusion_header,
            'text'
          )
        );
        setEndExclusionBody(
          extractToArrayOfArrayObjectsWithId(data.end_exclusion_body, 'text')
        );
        setEndExclusionHeader(
          extractToArrayOfArrayObjectsWithId(data.end_exclusion_header, 'text')
        );
        setEndInclusionBody(
          extractToArrayOfArrayObjectsWithId(data.end_inclusion_body, 'text')
        );
        setEndInclusionHeader(
          extractToArrayOfArrayObjectsWithId(data.end_inclusion_header, 'text')
        );
        setSubTotal(data.subtotal_flag);
        setTotal(data.total_flag);
        setTotalSpecialCharacter(data.total_special_character_flag);
        setBeginResetList(data.begin_alias);
        setEndResetList(data.end_alias);
      });
    }
  }, [props.editData]);

  useEffect(() => {
    const enable = beginAliasAddEditList.some(
      (item) =>
        item &&
        item.list &&
        item.list[0] &&
        item.list[0].alias &&
        item.list[0].alias.length >= 0
    );

    setIsEnableAdd(!enable);
  }, [beginAliasAddEditList]);

  const handleAddAlias = (value, id, event, fieldName) => {
    const addEditAlias = { alias: value, id: `${id}` };
    let list = [];
    if (fieldName === 'beginAlias') {
      list = beginAliasAddEditList.map((alist, i) =>
        alist.id === id ? { ...alist, ...addEditAlias } : alist
      );
      setBeginAliasAddEditList(list);
    }
    if (fieldName === 'endAlias') {
      list = endAliasAddEditList.map((alist, i) =>
        alist.id === id ? { ...alist, ...addEditAlias } : alist
      );
      setEndAliasAddEditList(list);
    }
  };

  const handleDynamicAliasAdd = (id, fieldName) => {
    const addNewAlias = { alias: '', id: `${id}` };
    const items =
      fieldName === 'beginAlias' ? beginAliasAddEditList : endAliasAddEditList;
    items.splice(id, 0, addNewAlias);
    const result = items.map((item, index) => ({ ...item, id: index }));
    setFocusFieldId(`alias_${id}`);

    if (fieldName === 'beginAlias') {
      setFocusFieldId({ ...focusFieldId, beginAlias: `alias_${id}` });
      setBeginAliasAddEditList(result);
    }
    if (fieldName === 'endAlias') {
      setFocusFieldId({ ...focusFieldId, endAlias: `alias_${id}` });
      setEndAliasAddEditList(result);
    }
  };

  const handleDeleteAlias = (id, fieldName) => {
    let removeAlias = [];
    if (fieldName === 'beginAlias') {
      removeAlias = beginAliasAddEditList.filter((alist) => alist.id !== id);
      setBeginAliasAddEditList(removeAlias);
    }
    if (fieldName === 'endAlias') {
      removeAlias = endAliasAddEditList.filter((alist) => alist.id !== id);
      setEndAliasAddEditList(removeAlias);
    }
  };

  const handleCloseButtonClick = () => {
    setOpen(false);
    props.setAddConfig(false);
  };

  const handleSaveButtonClick = () => {
    const beginAliasList = filter(
      map(beginAliasAddEditList, (item) => compact(map(item.list, 'alias'))),
      size
    );
    const endAliasList = filter(
      map(endAliasAddEditList, (item) => compact(map(item.list, 'alias'))),
      size
    );
    const data = {
      begin_alias: beginAliasList,
      end_alias: endAliasList,
      begin_exclusion_body: filter(
        map(beginExclusionBody, (item) => compact(map(item.list, 'text'))),
        size
      ),
      begin_exclusion_header: filter(
        map(beginExclusionHeader, (item) => compact(map(item.list, 'text'))),
        size
      ),
      begin_inclusion_body: filter(
        map(beginInclusionBody, (item) => compact(map(item.list, 'text'))),
        size
      ),
      begin_inclusion_header: filter(
        map(beginInclusionHeader, (item) => compact(map(item.list, 'text'))),
        size
      ),
      end_exclusion_body: filter(
        map(endExclusionBody, (item) => compact(map(item.list, 'text'))),
        size
      ),
      end_exclusion_header: filter(
        map(endExclusionHeader, (item) => compact(map(item.list, 'text'))),
        size
      ),
      end_inclusion_body: filter(
        map(endInclusionBody, (item) => compact(map(item.list, 'text'))),
        size
      ),
      end_inclusion_header: filter(
        map(endInclusionHeader, (item) => compact(map(item.list, 'text'))),
        size
      ),
      subtotal_flag: subTotal,
      total_flag: total,
      total_special_character_flag: totalSpecialCharacter,
      top_threshold: topThreshold ? Number(topThreshold) : null,
    };

    const hosData =
      hospitalCodeList && hospitalCodeList.hospitalCode
        ? hospitalCodeList.hospitalCode
        : hospitalCodeList;
    const hospitalData = hospitalCodeList
      ? map(hosData, (hData) => (typeof hData === 'string' ? hData : hData.id))
      : [];

    const docId = docgroupName.id;
    const finalConfigData = { [`${docId}`]: data };

    let newDocConfigObj = {};
    if (editData && editData.length > 0) {
      editData &&
        editData.map((fData, index) => {
          if (fData && fData.docgroupConfig_id) {
            mapKeys(fData.docgroupConfig_id, function (value, key) {
              const fetchKey = find(
                fData.docgroup_id,
                (dData) => dData.name === key
              );
              newDocConfigObj = {
                ...newDocConfigObj,
                [`${fetchKey.id}`]: value,
              };
            });
          }
        });
    }
    const docConfigData = { ...newDocConfigObj, ...finalConfigData };
    const finalData = {
      ...editData[0],
      docgroupConfig_id: docConfigData,
      hospital_id: hospitalData,
    };
    const urlPath =
      props.addConfigType === 'edit' || viewName === 'edit'
        ? `/${path}/${
            props.addType && props.addType === 'edit' ? finalData.id : code
          }`
        : props.addType && props.addType === 'edit'
        ? `/${path}/${finalData.id}`
        : `/${path}`;

    const viewData =
      props.addConfigType === 'edit' ||
      viewName === 'edit' ||
      (props.addType && props.addType === 'edit')
        ? { method: 'PUT', data: JSON.stringify(finalData) }
        : JSON.stringify(finalData);

    apiFetch(`${urlPath}`, viewData)
      .then((result) => {
        props.setEditData([{ ...result }]);
        props.setAddConfig(false);
        props.setAddType && props.setAddType('edit');
        props.setEditDocumentData({});
        // history.push(`/${path}`);
      })
      .catch((error) => {
        props.setAddConfig(false);
        console.log(error);
      });
  };

  const handleClose = () => {
    props.setAddConfig(false);
    setOpen(false);
  };

  return (
    <Fragment>
      <Dialog
        open={open}
        onClose={props.addConfigType === 'view' ? handleClose : undefined}
        className={classes.dialogContainer}
        fullWidth
        maxWidth={'lg'}
      >
        <DialogContent>
          {props.addConfigType === 'view' ? (
            <ViewDocType
              editData={editData}
              editDocumentData={editDocumentData}
            />
          ) : (
            <Grid item container direction='column' spacing={2}>
              <Grid item lg={7} md={7} sm={10} xs={12} container>
                <Typography
                  variant='body2'
                  style={{ width: '100%' }}
                  className={classes.textFormatHeader}
                >{` Document Name${
                  props.addConfigType && props.addConfigType === 'edit'
                    ? '  :'
                    : '*'
                }`}</Typography>
                {props.addConfigType && props.addConfigType === 'edit' ? (
                  <Typography
                    variant='body2'
                    display='inline'
                    style={{ paddingLeft: 10 }}
                  >
                    {docgroupName && docgroupName.name ? docgroupName.name : ''}
                  </Typography>
                ) : (
                  <Grid item xs={12}>
                    <FormAutocomplete
                      id='docgroupName'
                      module='document'
                      placeholder='Document name'
                      setSelectedData={setDocgroupName}
                      displayValue={'name'}
                      removeSelected={true}
                      selectedDocIdList={
                        documentList && documentList.map((lItem) => lItem.id)
                      }
                      selectedValue={
                        editDocumentData && editDocumentData.name
                          ? editDocumentData
                          : {}
                      }
                      disabled={
                        props.addConfigType && props.addConfigType === 'edit'
                      }
                    />
                  </Grid>
                )}
              </Grid>
              <Grid item lg={7} md={7} sm={10} xs={12} container>
                <ListReorder
                  aliasAddEditList={beginAliasAddEditList}
                  setAliasAddEditList={setBeginAliasAddEditList}
                  resetList={beginResetList}
                  setResetList={setBeginResetList}
                  listHeader={'Begining Alias*'}
                  fieldName={'beginAlias'}
                  focusFieldId={focusFieldId.beginAlias}
                  handleAddAlias={handleAddAlias}
                  isEnableAdd={isEnableAdd}
                  handleDynamicAliasAdd={handleDynamicAliasAdd}
                  handleDeleteAlias={handleDeleteAlias}
                  type='ARRAYOFARRAY'
                  nestedFieldName='alias'
                  disabled={false}
                />
              </Grid>
              <Grid item lg={7} md={7} sm={10} xs={12} container>
                <ListReorder
                  aliasAddEditList={endAliasAddEditList}
                  setAliasAddEditList={setEndAliasAddEditList}
                  resetList={endResetList}
                  setResetList={setEndResetList}
                  listHeader={'Ending Alias*'}
                  fieldName={'endAlias'}
                  focusFieldId={focusFieldId.endAlias}
                  handleAddAlias={handleAddAlias}
                  isEnableAdd={isEnableAdd}
                  handleDynamicAliasAdd={handleDynamicAliasAdd}
                  handleDeleteAlias={handleDeleteAlias}
                  type='ARRAYOFARRAY'
                  nestedFieldName='alias'
                  disabled={false}
                />
              </Grid>
              <Grid item xs={11}>
                <Divider />
              </Grid>
              <Grid item lg={7} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >
                  {'Begin Inclusion Body'}
                </Typography>
                <DynamicCardDisplay
                  fieldName={'beginInclusionBody'}
                  arrayFieldList={beginInclusionBody}
                  setArrayAddEditList={setBeginInclusionBody}
                  type='ARRAYOFARRAY'
                  objectName='text'
                />
              </Grid>
              <Grid item lg={7} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >
                  {'Begin Inclusion Header'}
                </Typography>
                <DynamicCardDisplay
                  fieldName={'beginInclusionHeader'}
                  arrayFieldList={beginInclusionHeader}
                  setArrayAddEditList={setBeginInclusionHeader}
                  type='ARRAYOFARRAY'
                  objectName='text'
                />
              </Grid>
              <Grid item lg={7} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >
                  {'End Inclusion Body'}
                </Typography>
                <DynamicCardDisplay
                  fieldName={'endInclusionBody'}
                  arrayFieldList={endInclusionBody}
                  setArrayAddEditList={setEndInclusionBody}
                  type='ARRAYOFARRAY'
                  objectName='text'
                />
              </Grid>
              <Grid item lg={7} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >
                  {'End Inclusion Header'}
                </Typography>
                <DynamicCardDisplay
                  fieldName={'endInclusionHeader'}
                  arrayFieldList={endInclusionHeader}
                  setArrayAddEditList={setEndInclusionHeader}
                  type='ARRAYOFARRAY'
                  objectName='text'
                />
              </Grid>

              <Grid item lg={7} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >
                  {'Begin Exclusion Body'}
                </Typography>
                <DynamicCardDisplay
                  fieldName={'beginExclusionBody'}
                  arrayFieldList={beginExclusionBody}
                  setArrayAddEditList={setBeginExclusionBody}
                  type='ARRAYOFARRAY'
                  objectName='text'
                />
              </Grid>
              <Grid item lg={7} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >
                  {'Begin Exclusion Header'}
                </Typography>
                <DynamicCardDisplay
                  fieldName={'beginExclusionHeader'}
                  arrayFieldList={beginExclusionHeader}
                  setArrayAddEditList={setBeginExclusionHeader}
                  type='ARRAYOFARRAY'
                  objectName='text'
                />
              </Grid>
              <Grid item lg={7} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >
                  {'End Exclusion Body'}
                </Typography>
                <DynamicCardDisplay
                  fieldName={'endExclusionBody'}
                  arrayFieldList={endExclusionBody}
                  setArrayAddEditList={setEndExclusionBody}
                  type='ARRAYOFARRAY'
                  objectName='text'
                />
              </Grid>

              <Grid item lg={7} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >
                  {'End Exclusion Header'}
                </Typography>
                <DynamicCardDisplay
                  fieldName={'endExclusionHeader'}
                  arrayFieldList={endExclusionHeader}
                  setArrayAddEditList={setEndExclusionHeader}
                  type='ARRAYOFARRAY'
                  objectName='text'
                />
              </Grid>
              <Grid item xs={11}>
                <Divider />
              </Grid>

              <Grid item lg={5} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >{` Top threshold`}</Typography>
                <FormTextField
                  id='topThreshold'
                  placeholder='Top threshold value'
                  inputValue={topThreshold}
                  setInputValue={setTopThreshold}
                  disabled={false}
                />
              </Grid>

              <Grid item xs={11}>
                <Divider />
              </Grid>
              <Grid item xs={11} container direction='row'>
                <Grid item>
                  <DisplayCheckBox
                    value={subTotal}
                    setValue={setSubTotal}
                    displayName={'Sub Total'}
                  />
                </Grid>
                <Grid item>
                  <DisplayCheckBox
                    value={total}
                    setValue={setTotal}
                    displayName={'Total'}
                  />
                </Grid>
                <Grid item>
                  <DisplayCheckBox
                    value={totalSpecialCharacter}
                    setValue={setTotalSpecialCharacter}
                    displayName={'Total Special Character'}
                  />
                </Grid>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions style={{ padding: 20 }}>
          {props.addConfigType !== 'view' && (
            <Button
              id={`save`}
              variant='contained'
              onClick={handleSaveButtonClick}
              disabled={
                (hospitalCodeList && hospitalCodeList.length <= 0) ||
                !(docgroupName && docgroupName.id) ||
                isEnableAdd
              }
              color={'primary'}
            >
              Save
            </Button>
          )}
          <Button
            id={`close`}
            variant='contained'
            onClick={handleCloseButtonClick}
            disabled={false}
            color={'default'}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Fragment>
  );
}

export default DoctypeConfigurationForm;

function ViewDocType(props) {
  const { editData, editDocumentData } = props;

  const classes = Style();
  const fieldNames = [
    { id: 'begin_alias', displayText: 'Begin Alias' },
    { id: 'end_alias', displayText: 'End Alias' },
    { id: 'begin_exclusion_body', displayText: 'Begin Exclusion Body' },
    { id: 'begin_exclusion_header', displayText: 'Begin Exclusion Header' },
    { id: 'begin_inclusion_body', displayText: 'Begin Inclusion Body' },
    { id: 'begin_inclusion_header', displayText: 'Begin Inclusion Header' },
    { id: 'end_exclusion_body', displayText: 'End Exclusion Body' },
    { id: 'end_exclusion_header', displayText: 'End Exclusion Header' },
    { id: 'end_inclusion_body', displayText: 'End Inclusion Body' },
    { id: 'end_inclusion_header', displayText: 'End Inclusion Header' },
    { id: 'subtotal_flag', displayText: 'Subtotal' },
    { id: 'top_threshold', displayText: 'Top threshold' },
    { id: 'total_flag', displayText: 'Total' },
    {
      id: 'total_special_character_flag',
      displayText: 'Total Speacial Characters',
    },
  ];

  const chipDisplay = (text, index = 0) => {
    return (
      <Chip
        key={`${text.slice(0, 5)}_${text.length}_${index}`}
        label={`${text}`}
        variant='outlined'
        // color='primary'

        className={classes.chipDisplay}
      ></Chip>
    );
  };

  return (
    <Grid>
      {editData &&
        editData[0] &&
        editData[0].docgroupConfig_id &&
        Object.entries(editData[0].docgroupConfig_id).map((value, index) => {
          if (
            value[0] === editDocumentData.id ||
            value[0] === editDocumentData.name
          ) {
            return (
              <Fragment key={`docConfig_id_${index}`}>
                <Grid item style={{ padding: 10 }}>
                  <Typography
                    variant='body2'
                    display='inline'
                    style={{
                      padding: 10,
                      fontSize: 14,
                      fontWeight: 500,
                      opacity: '0.5',
                    }}
                  >
                    Document type:
                  </Typography>
                  <Typography variant='body2' display='inline'>
                    {value[0]}
                  </Typography>
                </Grid>
                <Divider />
                {fieldNames.map((field, index) => {
                  return (
                    <Fragment key={`field_${index}`}>
                      <Grid item container direction='row'>
                        <Grid item style={{ padding: 10, width: '30%' }}>
                          <Typography
                            variant='body2'
                            display='inline'
                            style={{
                              padding: 10,
                              fontSize: 14,
                              fontWeight: 500,
                              opacity: '0.5',
                            }}
                          >
                            {field.displayText}
                          </Typography>
                        </Grid>
                        <Grid item style={{ width: '40%', padding: 10 }}>
                          {typeof value[1][field.id] === 'string' ||
                          typeof value[1][field.id] === 'boolean' ||
                          typeof value[1][field.id] === 'number' ? (
                            <Typography variant='body2' display='inline'>
                              {value[1][field.id]}
                            </Typography>
                          ) : value[1] &&
                            value[1][field.id] &&
                            value[1][field.id].length === 0 ? (
                            <Typography variant='body2' display='inline'>
                              {'None'}
                            </Typography>
                          ) : Array.isArray(value[1][field.id]) ? (
                            value[1][field.id].map((data, index) => {
                              return typeof data === 'string' ? (
                                chipDisplay(data, index)
                              ) : typeof data === 'object' && data.name ? (
                                chipDisplay(data.name, index)
                              ) : data &&
                                Array.isArray(data) &&
                                data.length > 0 ? (
                                <Card
                                  variant='outlined'
                                  key={`nested_${index}`}
                                  style={{
                                    padding: 8,
                                    marginBottom: 5,
                                    display: 'inline-block',
                                    marginRight: 5,
                                  }}
                                >
                                  {data.map((dataItem, itemIndex) =>
                                    typeof dataItem === 'string'
                                      ? chipDisplay(dataItem, itemIndex)
                                      : ''
                                  )}
                                </Card>
                              ) : (
                                ''
                              );
                            })
                          ) : typeof value[1][field.id] === 'object' ? (
                            value[1] &&
                            value[1][field.id] &&
                            value[1][field.id].name ? (
                              value[1][field.id].name
                            ) : (
                              ''
                            )
                          ) : (
                            'None'
                          )}
                        </Grid>
                      </Grid>
                      <Divider />
                    </Fragment>
                  );
                })}
              </Fragment>
            );
          }
        })}
    </Grid>
  );
}

function DisplayCheckBox(props) {
  const { value, setValue, displayName } = props;
  return (
    <Fragment>
      <Checkbox
        checked={value}
        onChange={() => {
          setValue(!value);
        }}
        color='primary'
      />
      <Typography
        variant='subtitle2'
        display='inline'
        style={{ opacity: '0.7', marginTop: 5, marginRight: 5 }}
      >
        {displayName}
      </Typography>
    </Fragment>
  );
}

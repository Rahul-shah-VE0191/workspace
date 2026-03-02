import React, { useEffect, Fragment } from 'react';
import { map, compact, filter, size, mapKeys, pickBy, find } from 'lodash';
import FormTextField from '../../atoms/FormComponents/FormTextField';
import BackButton from '../../atoms/FormComponents/BackButton';
import FormButton from '../../atoms/FormComponents/FormButton';
import DeleteDialog from '../../atoms/CustomComponents/DeleteDialog';
import { Link, Paper, Typography, Grid, Checkbox } from '@material-ui/core';
import useApiFetch from '../../../hooks/useApiFetch';
import { useParams, useHistory } from 'react-router-dom';

import AddCircleIcon from '@material-ui/icons/AddCircle';
import DeleteIcon from '@material-ui/icons/Delete';
import OverlayLoader from '../../atoms/CustomComponents/OverlayLoader';

import FormMultiSelect from '../../atoms/FormComponents/FormMultiSelect';

import TableComponent from '../../atoms/CustomComponents/TableComponent';
import DoctypeConfigurationForm from '../../containers/DocumentType/DoctypeConfigurationForm';
import Style from '../style';

function AddEditDocumentType() {
  const { path = '', viewName = '', code = '' } = useParams();
  const classes = Style();
  const history = useHistory();
  const [editData, setEditData] = React.useState([]);

  const [hospitalCodeList, setHospitalCodeList] = React.useState([]);
  const [documentList, setDocumentList] = React.useState([]);
  const [editDocumentData, setEditDocumentData] = React.useState({});
  const [addType, setAddType] = React.useState(false);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [addConfig, setAddConfig] = React.useState(false);

  const pathName = path === 'docgroups' ? 'Document Segregation' : path;
  const moduleName = pathName
    ? pathName[0].toUpperCase() + pathName.slice(1)
    : '';

  const hText = viewName
    ? viewName[0].toUpperCase() + viewName.slice(1)
    : 'Create';
  const apiFetch = useApiFetch();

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
      apiFetch(`/${path}/${code}`)
        .then((data) => {
          setEditData([data]);
        })
        .catch((error) => {
          console.log('error', error);
        });
    }
  }, [viewName]);

  useEffect(() => {
    editData.map((data) => {
      setHospitalCodeList(data.hospital_id);
      setDocumentList(data.docgroup_id);
    });
  }, [editData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    history.push(`/${path}`);
  };

  const extractAlias = (aliasList) => {
    let list = [];
    if (aliasList.length > 0) {
      aliasList.map((alias, i) => {
        list.push({ alias: alias, id: i });
        if (aliasList.length - 1 === i) list.push({ alias: '', id: i + 1 });
      });
    } else {
      list.push({ alias: '', id: 1 });
    }
    return list;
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
        history.push('/claims');
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const handleItemsSelect = (items) => {
    setHospitalCodeList({ ...hospitalCodeList, ...items });
  };

  const handleEditIconClick = (rowData) => {
    setEditDocumentData(rowData);
    setAddConfig('edit');
  };

  const handleViewClick = (rowData) => {
    setEditDocumentData(rowData);
    setAddConfig('view');
  };

  const handleRemoveIconClick = (dataId) => {
    const data = { ...editData[0] };
    const docData = documentList.find((item) => item.id === dataId);
    const filteredData = pickBy(
      data.docgroupConfig_id,
      (value, key) => key !== docData.id && key !== docData.name
    );
    let newDocConfigObj = {};
    mapKeys(filteredData, function (value, key) {
      const fetchKey = find(data.docgroup_id, (dData) => dData.name === key);
      newDocConfigObj = {
        ...newDocConfigObj,
        [`${fetchKey.id}`]: value,
      };
    });
    const hosData =
      hospitalCodeList && hospitalCodeList.hospitalCode
        ? hospitalCodeList.hospitalCode
        : hospitalCodeList;
    const hospitalData = hospitalCodeList
      ? map(hosData, (hData) => (typeof hData === 'string' ? hData : hData.id))
      : [];
    const finalData = {
      ...data,
      docgroupConfig_id: newDocConfigObj,
      hospital_id: hospitalData,
    };
    const viewData = { method: 'PUT', data: JSON.stringify(finalData) };
    apiFetch(`/${path}/${finalData.id}`, viewData)
      .then((result) => {
        setEditData([{ ...result }]);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  return (
    <Grid container direction='column' justify='center' spacing={4}>
      <Grid item container direction='row'>
        <Grid item>
          <BackButton />
        </Grid>
        <Grid item style={{ marginLeft: 30, verticalAlign: 'center' }}>
          <Typography variant='h6'>{`${hText} ${moduleName}`}</Typography>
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
          <form onSubmit={handleSubmit}>
            <Grid item container direction='column' spacing={2}>
              <Grid item lg={5} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.textFormatHeader}
                >{`Hospital Code*
                `}</Typography>
                {
                  <FormMultiSelect
                    id={`hospitalCode`}
                    handleSelect={handleItemsSelect}
                    displayValue={{ option1: 'hospital_code', option2: 'name' }}
                    placeholder='Choose hospitals'
                    selectionLimit={10}
                    module={'hospitals'}
                    disabled={false}
                    customFetch={true}
                    //override={true}
                    //field={'hospital_code'}
                    selectedValue={editData.length > 0 ? hospitalCodeList : ''}
                  />
                }
              </Grid>
              <Grid item lg={5} md={7} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  display='inline'
                  className={classes.linkText}
                  onClick={() => setAddConfig('create')}
                >
                  Add Configuration
                </Typography>
              </Grid>
              {documentList.length > 0 && (
                <Grid item lg={5} md={7} sm={10} xs={12}>
                  <TableComponent
                    tableData={documentList}
                    columnName={'documentsList'}
                    handleEditIconClick={handleEditIconClick}
                    handleViewClick={handleViewClick}
                    handleRemoveIconClick={handleRemoveIconClick}
                    removeFilter={true}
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
                    type='submit'
                    buttonText='Save'
                    disabled={
                      (hospitalCodeList && hospitalCodeList.length > 0) ||
                      (documentList && documentList.length > 0)
                        ? false
                        : true
                    }
                  />
                </Grid>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Grid>

      {(addConfig === 'edit' ||
        addConfig === 'create' ||
        addConfig === 'view') && (
        <DoctypeConfigurationForm
          openDialog={
            addConfig === 'edit' ||
            addConfig === 'create' ||
            addConfig === 'view'
          }
          setAddConfig={setAddConfig}
          editData={editData}
          setEditData={setEditData}
          setEditDocumentData={setEditDocumentData}
          documentList={documentList}
          editDocumentData={editDocumentData}
          hospitalCodeList={hospitalCodeList}
          addConfigType={addConfig}
          setAddType={setAddType}
          addType={addType}
        />
      )}
      <DeleteDialog
        openDialog={openDialog}
        setOpenDialog={setOpenDialog}
        handleConfirm={handleDelete}
      />
      {loading === true && <OverlayLoader openLoader={loading} />}
    </Grid>
  );
}
export default AddEditDocumentType;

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

function AddEditAlias(props) {
  const { aliasAddEditList, focusFieldId, fieldName, isEnableAdd } = props;

  const handleAddAliasFunction = () => {
    props.handleAddAlias();
  };

  return (
    <React.Fragment>
      {aliasAddEditList.map((state, aliasId) => (
        <Grid
          item
          container
          direction='row'
          justify='space-between'
          key={`alias_${aliasId}`}
        >
          <Grid item style={{ width: '90%' }}>
            <FormTextField
              uid={state.id}
              id={`alias_${state.id}`}
              placeholder='Enter alias'
              inputValue={state.alias}
              setInputValue={props.handleAddAlias}
              fieldName={fieldName}
              focusFieldId={
                fieldName === 'beginAlias'
                  ? focusFieldId.beginAlias
                  : focusFieldId.endAlias
              }
              handleEnter={() =>
                isEnableAdd === true &&
                props.handleDynamicAliasAdd(Number(state.id) + 1, fieldName)
              }
              dynamicField={true}
            />
          </Grid>

          <Grid
            item
            style={{
              marginTop: 15,
              marginLeft: 10,
            }}
          >
            {aliasAddEditList && aliasAddEditList.length - 1 === aliasId ? (
              <AddCircleIcon
                color={`${isEnableAdd ? 'primary' : 'disabled'}`}
                onClick={() =>
                  isEnableAdd === true &&
                  props.handleDynamicAliasAdd(Number(state.id) + 1, fieldName)
                }
              />
            ) : (
              <DeleteIcon
                onClick={() => props.handleDeleteAlias(state.id, fieldName)}
              />
            )}
          </Grid>
        </Grid>
      ))}
    </React.Fragment>
  );
}

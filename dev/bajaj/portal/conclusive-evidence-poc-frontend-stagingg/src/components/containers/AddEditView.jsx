import React, { useEffect } from 'react';
import FormTextField from '../atoms/FormComponents/FormTextField';
import BackButton from '../atoms/FormComponents/BackButton';
import FormButton from '../atoms/FormComponents/FormButton';
import DeleteDialog from '../atoms/CustomComponents/DeleteDialog';
import { Link, Paper, Typography, Grid } from '@material-ui/core';
import useApiFetch from '../../hooks/useApiFetch';
import { useParams, useHistory } from 'react-router-dom';
import ListReorder from '../atoms/CustomComponents/ListReorder';

import OverlayLoader from '../atoms/CustomComponents/OverlayLoader';
import Style from './style';

function AddEditView() {
  const { path = '', viewName = '', code = '' } = useParams();
  const classes = Style();
  const history = useHistory();
  const [editData, setEditData] = React.useState([]);
  const [keyword, setKeyword] = React.useState('');
  const [aliasAddEditList, setAliasAddEditList] = React.useState([
    { alias: '', id: '0' },
  ]);
  const [isEnableAdd, setIsEnableAdd] = React.useState(false);
  const [icdCode, setIcdCode] = React.useState('');
  const [dataId, setDataId] = React.useState(null);
  const [focusFieldId, setFocusFieldId] = React.useState(false);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [resetList, setResetList] = React.useState([]);

  const pathName =
    path === 'tissues'
      ? 'Tissue'
      : path === 'diagnoses'
      ? 'Diagnosis'
      : path === 'procedures'
      ? 'Procedure'
      : path === 'procedureGroup'
      ? 'Procedure Group'
      : path === 'drugs'
      ? 'Drug'
      : path;
  const moduleName = pathName
    ? pathName[0].toUpperCase() + pathName.slice(1)
    : '';

  const hText = viewName
    ? viewName[0].toUpperCase() + viewName.slice(1)
    : 'Create';
  const apiFetch = useApiFetch();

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
    let aliaslist = [];
    editData &&
      editData.map((data) => {
        setDataId(data.id);
        setKeyword(String(data.name));

        data && data.alias && data.alias.length > 0
          ? data.alias.map((alias, i) => {
              aliaslist.push({ alias: alias, id: i });
              if (data.alias.length - 1 === i)
                aliaslist.push({ alias: '', id: i + 1 });
            })
          : aliaslist.push({ alias: '', id: 1 });

        setAliasAddEditList(aliaslist);
        setResetList(data.alias);
        data.ICD_code && setIcdCode(String(data.ICD_code));
      });
  }, [editData]);

  useEffect(() => {
    const enable = aliasAddEditList.some(
      (item) => item && item.alias && item.alias.length <= 0
    );
    setIsEnableAdd(!enable);
  }, [aliasAddEditList]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const aliasList = aliasAddEditList
      .filter((alist) => alist.alias.length > 0)
      .map((list) => list.alias);
    const data =
      moduleName === 'Diagnosis'
        ? { name: keyword, alias: aliasList, ICD_code: icdCode }
        : { name: keyword, alias: aliasList };

    const urlPath =
      viewName && viewName === 'edit' ? `/${path}/${code}` : `/${path}`;

    const viewData =
      viewName && viewName === 'edit'
        ? { method: 'PUT', data: JSON.stringify(data) }
        : JSON.stringify(data);

    apiFetch(`${urlPath}`, viewData)
      .then((result) => {
        history.push(`/${path}`);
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
        history.push('/claims');
      })
      .catch((error) => {
        console.log(error);
      });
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
    // setAliasAddEditList([...aliasAddEditList, addNewAlias]);
  };

  const handleDeleteAlias = (id) => {
    const removeAlias = aliasAddEditList.filter((alist) => alist.id !== id);
    setAliasAddEditList(removeAlias);
  };

  return (
    <Grid
      container
      direction='column'
      justify='center'
      spacing={4}
      data-test='component-add-edit-view'
    >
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
              <Grid item lg={6} md={8} sm={10} xs={12}>
                <Typography
                  variant='body2'
                  className={classes.textFormatHeader}
                >
                  {` ${moduleName} keyword*`}
                </Typography>
                <FormTextField
                  id='keyword'
                  placeholder='keyword'
                  inputValue={keyword}
                  setInputValue={setKeyword}
                />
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
              </Grid>

              {moduleName === 'Diagnosis' && (
                <Grid
                  item
                  lg={5}
                  md={7}
                  sm={10}
                  xs={12}
                  style={{ marginBottom: 20 }}
                >
                  <Typography
                    variant='body2'
                    className={classes.textFormatHeader}
                  >{`ICD code*`}</Typography>
                  <FormTextField
                    id='icdCode'
                    placeholder='ICD code'
                    inputValue={icdCode}
                    setInputValue={setIcdCode}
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
                      (keyword && keyword.length === 0) ||
                      (aliasAddEditList &&
                        aliasAddEditList[0] &&
                        aliasAddEditList[0].alias &&
                        aliasAddEditList[0].alias.length === 0)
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
export default AddEditView;

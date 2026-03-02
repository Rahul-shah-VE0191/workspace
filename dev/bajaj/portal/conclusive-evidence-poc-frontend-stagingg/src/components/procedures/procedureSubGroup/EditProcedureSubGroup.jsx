
import React, { useEffect,useState } from 'react';
import FormTextField from '../../atoms/FormComponents/FormTextField';
import FormTextArea from '../../atoms/FormComponents/FormTextArea';
import BackButton from '../../atoms/FormComponents/BackButton';
import FormButton from '../../atoms/FormComponents/FormButton';
import FormAutocomplete from '../../atoms/FormComponents/FormAutocomplete';
import { Button, Link, Paper, Typography, Grid } from '@material-ui/core';
import useApiFetch from '../../../hooks/useApiFetch';
import { useParams, useHistory } from 'react-router-dom';
import DeleteDialog from '../../atoms/CustomComponents/DeleteDialog';
import OverlayLoader from '../../atoms/CustomComponents/OverlayLoader';
function EditProcedureSubGroup() {
  const apiFetch = useApiFetch();

  const { path = '', viewName = '', code = '' } = useParams();
  const history = useHistory();
  const [procedureName, setProcedureName] = React.useState('');
  const [procedureCode, setProcedureCode] = React.useState('');
  const [procedureGroup, setProcedureGroup] = React.useState({});
  const [procedureList, setprocedureList] = React.useState([]);

  const[snomedctCode, setSnomedctCode ] =useState([])

 

  const [editData, setEditData] = React.useState([]);
  const [dataId, setDataId] = React.useState(null);

  const moduleName = path ? path[0].toUpperCase() + path.slice(1) : '';
    const [openDialog, setOpenDialog] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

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
      console.log('data')
      setDataId(data.id);
      setProcedureName(String(data.name));
      setProcedureCode(String(data.procedure_code));
      setSnomedctCode(String(data.snomedct_code))
      setProcedureGroup(data.procedure_group || {});
    });
  }, [editData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      name: procedureName,
      procedure_code: procedureCode,
      snomedct_code :snomedctCode,
      fk_procedure_group: procedureGroup.id || {},
    };
    // console.log(data);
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
        history.push(`/${path}`);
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
          <Typography variant='h6'>
            {`${
              viewName && viewName !== '' ? 'Edit' : 'Create'
            }  ${moduleName}`}
          </Typography>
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
            <Grid item container direction='column' spacing={3}>
              <Grid item lg={5} md={7} sm={10} xs={12}>
                <Typography variant='body1'>Procedure Code*</Typography>
                <FormTextField
                  id='procedures'
                  placeholder='Procedure code'
                  inputValue={procedureCode}
                  setInputValue={setProcedureCode}
                />
              </Grid>
              <Grid item lg={5} md={7} sm={10} xs={12}>
                <Typography variant='body1'>SNOMED Code*</Typography>
                <FormTextField
                  id='snomedct_code'
                  placeholder='SNOMED code'
                  inputValue={snomedctCode}
                  setInputValue={setSnomedctCode}
                />
              </Grid>
              <Grid item lg={5} md={7} sm={10} xs={12}>
                <Typography variant='body1'>Procedure Name*</Typography>
                <FormTextArea
                  id='procedureName'
                  placeholder='Procedure name'
                  inputValue={procedureName}
                  setInputValue={setProcedureName}
                />
              </Grid>
              <Grid
                item
                lg={5}
                md={7}
                sm={10}
                xs={12}
                style={{ marginBottom: 20 }}
              >
                <Typography variant='body1' gutterBottom>
                  Procedure Group*
                </Typography>
                <FormAutocomplete
                  module='procedureGroup'
                  setSelectedData={setProcedureGroup}
                  displayValue={'name'}
                  selectedValue={editData.length > 0 ? procedureGroup : null}
                />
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
                      procedureName.length === 0 ||
                      procedureCode.length === 0 ||
                      snomedctCode.length === 0 ||
                      procedureGroup === null ||
                      procedureGroup === undefined ||
                      Object.keys(procedureGroup).length === 0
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
export default EditProcedureSubGroup;

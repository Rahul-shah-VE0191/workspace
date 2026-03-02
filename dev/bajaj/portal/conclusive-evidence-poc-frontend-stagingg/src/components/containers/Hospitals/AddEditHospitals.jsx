import React, { useEffect } from 'react';
import FormTextField from '../../atoms/FormComponents/FormTextField';
import BackButton from '../../atoms/FormComponents/BackButton';
import FormButton from '../../atoms/FormComponents/FormButton';
import DeleteDialog from '../../atoms/CustomComponents/DeleteDialog';
import { Link, Paper, Typography, Grid } from '@material-ui/core';
import useApiFetch from '../../../hooks/useApiFetch';
import { useParams, useHistory } from 'react-router-dom';

import OverlayLoader from '../../atoms/CustomComponents/OverlayLoader';

function AddEditHospitals() {
  const { path = '', viewName = '', code = '' } = useParams();
  const history = useHistory();
  const [editData, setEditData] = React.useState([]);
  const [hospitalCode, setHospitalCode] = React.useState('');
  const [hospitalName, setHospitalName] = React.useState('');
  const [storedFieldValue, setStoredFieldValue] = React.useState({
    hospitalCode: '',
    hospitalName: '',
  });

  const [focusFieldId, setFocusFieldId] = React.useState(false);
  const [openDialog, setOpenDialog] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const pathName = path === 'hospitals' ? 'Hospital' : path;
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
          setEditData([data.result]);
        })
        .catch((error) => {
          console.log('error', error);
        });
    }
  }, [viewName]);

  useEffect(() => {
    editData.map((data) => {
      setHospitalCode(String(data.hospital_code));
      setHospitalName(String(data.name));
      setStoredFieldValue({
        ...storedFieldValue,
        ...{
          hospitalCode: data.hospital_code,
          hospitalName: data.name,
        },
      });
    });
  }, [editData]);

  const handleSubmit = (e) => {
    e.preventDefault();

    //const data = { hospital_code: hospitalCode, hospital_name: hospitalName };
    const editedData =
      storedFieldValue.hospitalCode !== hospitalCode
        ? { field_name: 'hospital_code', value: hospitalCode }
        : { field_name: 'hospital_name', value: hospitalName };
    const data =
      viewName && viewName === 'edit'
        ? editedData
        : { hospital_code: hospitalCode, hospital_name: hospitalName };

    const urlPath =
      viewName && viewName === 'edit' ? `/${path}/${code}` : `/${path}`;

    const viewData =
      viewName && viewName === 'edit'
        ? { method: 'PUT', data: JSON.stringify(data) }
        : JSON.stringify(data);

    //const viewData = { method: 'PUT', data: JSON.stringify(data) };

    apiFetch(`${urlPath}`, viewData)
      .then((result) => {
        history.push(`/${path} `);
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
                <Typography variant='body1'>
                  {` ${moduleName} Code*`}
                </Typography>
                <FormTextField
                  id='hospitalCode'
                  placeholder='Hospital Code'
                  inputValue={hospitalCode}
                  setInputValue={setHospitalCode}
                  disabled={
                    viewName &&
                    viewName === 'edit' &&
                    hospitalName !== storedFieldValue.hospitalName
                  }
                />
              </Grid>
              <Grid item lg={5} md={7} sm={10} xs={12}>
                <Typography variant='body1'>
                  {` ${moduleName} Name*`}
                </Typography>
                <FormTextField
                  id='hospitalName'
                  placeholder='Hospital Name'
                  inputValue={hospitalName}
                  setInputValue={setHospitalName}
                  disabled={
                    viewName &&
                    viewName === 'edit' &&
                    hospitalCode !== storedFieldValue.hospitalCode
                  }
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
                    type='submit'
                    buttonText='Save'
                    disabled={
                      (hospitalName && hospitalName.length === 0) ||
                      (hospitalCode && hospitalCode.length === 0)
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
export default AddEditHospitals;

import React, { useState, useEffect } from 'react';
import FormTextField from '../components/atoms/FormComponents/FormTextField';
import FormEmail from '../components/atoms/FormComponents/FormEmail';
import FormButton from '../components/atoms/FormComponents/FormButton';
import { Grid, Typography } from '@material-ui/core';
import useApiFetch from '../hooks/useApiFetch';
import { Link, useHistory } from 'react-router-dom';
import FormDialog from '../components/atoms/FormComponents/FormDialog';
import OverlayLoader from '../components/atoms/CustomComponents/OverlayLoader';

function Signup(props) {
  const history = useHistory();
  const { setEnableSignup } = props;
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState({ name: '', email: '', organization: '' });
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const apiFetch = useApiFetch();
  useEffect(() => {
    return () => {
      setError({ name: '', email: '', organization: '' });
    };
  }, []);
  useEffect(() => {
    if (error.name.length > 0 && name.trim().length <= 0) {
      setName('');
    } else if (error.email.length > 0 && email.trim().length <= 0) {
      setEmail('');
    } else if (
      error.organization.length > 0 &&
      organization.trim().length <= 0
    ) {
      setOrganization('');
    }
  }, [error]);

  const handleLinkClick = () => {
    setEnableSignup(false);
    history.push('/');
  };
  const handleDialogClose = () => {
    history.push('/');
    setEnableSignup(false);
    setOpenDialog(false);
  };
  const clearFields = () => {
    setName('');
    setOrganization('');
    setEmail('');
  };

  const handleSignup = () => {
    setLoading(true);
    let formData = new FormData();
    formData.append('name', name.trim());
    formData.append('organization', organization.trim());
    formData.append('email', email.trim());

    apiFetch(`/marketing/signup`, formData)
      .then((result) => {
        setLoading(false);
        clearFields();
        setOpenDialog(true);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const validateEmail = (id = 'email', email) => {
    const regexp =
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return email && email.length > 0
      ? regexp.test(email) === false
        ? setError({ ...error, email: 'Enter valid email' })
        : setError({ ...error, email: '' })
      : false;
  };

  const ValidateField = (id, str) => {
    const fieldName = id[0].toUpperCase() + id.slice(1);
    if (str.trim().length <= 0) {
      setError({ ...error, [`${id}`]: `Enter valid ${id}` });
    } else if (!str.match(/^[a-z A-Z][a-zA-Z0-9_]*$/)) {
      setError({
        ...error,
        [`${id}`]: `${fieldName} starts with alphabets and can contain only alphabets,numbers and underscore`,
      });
    } else if (str.length > 100) {
      setError({ ...error, [`${id}`]: `Field exceeds maximum limit ` });
    } else {
      setError({ ...error, [`${id}`]: '' });
    }
  };

  return (
    <React.Fragment>
      <Grid item style={{ padding: 20 }}>
        <Grid item style={{ marginTop: 64, marginBottom: 20 }}>
          <Typography
            component='h1'
            variant='h5'
            style={{ textAlign: 'center' }}
          >
            Sign up
          </Typography>
        </Grid>
        <Grid item style={{ marginBottom: 20 }}>
          <FormTextField
            id='name'
            placeholder='name'
            inputValue={name}
            setInputValue={setName}
            required={true}
            label='Name'
            validateField={ValidateField}
          />
          {error.name.length > 0 && (
            <Typography variant='caption' style={{ color: 'red' }}>
              {error.name}
            </Typography>
          )}
        </Grid>
        <Grid item style={{ marginBottom: 20 }}>
          <FormTextField
            id='organization'
            required={true}
            placeholder='organization'
            inputValue={organization}
            setInputValue={setOrganization}
            label='Organization'
            validateField={ValidateField}
          />
          {error.organization.length > 0 && (
            <Typography variant='caption' style={{ color: 'red' }}>
              {error.organization}
            </Typography>
          )}
        </Grid>
        <Grid item style={{ marginBottom: 20 }}>
          <FormEmail
            id='email'
            placeholder='abc@example.com'
            inputValue={email}
            required={true}
            setInputValue={setEmail}
            label='Email'
            handleOnBlur={validateEmail}
            validateField={validateEmail}
          />
          {error.email.length > 0 && (
            <Typography variant='caption' style={{ color: 'red' }}>
              {error.email}
            </Typography>
          )}
        </Grid>
        <Grid item style={{ marginBottom: 20 }}>
          <FormButton
            buttonText='Signup'
            type='submit'
            disabled={
              name.length <= 0 ||
              organization.length <= 0 ||
              email.length <= 0 ||
              (error && error.email && error.email.length > 0) ||
              (error && error.name && error.name.length > 0) ||
              (error && error.organization && error.organization.length > 0)
            }
            handleButtonClick={handleSignup}
            width={true}
          />
        </Grid>
        <Grid item>
          <Typography
            variant='body2'
            style={{ textAlign: 'center' }}
            display='block'
          >
            {` Already a user?  `}
            <Link to='#' onClick={handleLinkClick}>
              Sign in
            </Link>
          </Typography>
        </Grid>
      </Grid>
      <FormDialog
        openDialog={openDialog}
        setOpenDialog={setOpenDialog}
        buttonText={['Close']}
        displayText={
          'Thank you for signing up with Vitraya. Our team will reach out to you through  the registered email.'
        }
        handleClick={handleDialogClose}
      />
      {loading === true && <OverlayLoader openLoader={loading} />}
    </React.Fragment>
  );
}

export default Signup;

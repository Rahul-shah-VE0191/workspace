import React from 'react';

import useForm from '../hooks/useForm';
import { AuthContext } from '../context/auth-context';
import { Alert, AlertTitle } from '@material-ui/lab';
import Button from '@material-ui/core/Button';
//import CssBaseline from '@material-ui/core/CssBaseline';
import TextField from '@material-ui/core/TextField';
import PropTypes from 'prop-types';

import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';
import { Grid } from '@material-ui/core';
import { Link, useLocation } from 'react-router-dom';
import Signup from './Signup';
import ReactPlayer from 'react-player';

var Config = require('../config');

const useStyles = makeStyles((theme) => ({
  paper: {
    marginTop: theme.spacing(8),
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  avatar: {
    margin: theme.spacing(1),
    backgroundColor: theme.palette.secondary.main,
  },
  form: {
    width: '100%', // Fix IE 11 issue.
    marginTop: theme.spacing(1),
  },
  submit: {
    margin: theme.spacing(3, 0, 2),
  },
  'player-wrapper': {
    position: 'relative',
    paddingTop: '56.25%' /* Player ratio: 100 / (1280 / 720) */,
  },

  'react-player': {
    position: 'absolute',
    top: 0,
    left: 0,
  },
}));

export default function SignIn() {
  const classes = useStyles();
  const location = useLocation();
  const auth = React.useContext(AuthContext);
  const [enableSignup, setEnableSignup] = React.useState(false);
  const initialValues = {
    username: '',
    password: '',
    documents: [],
  };
  const { fields, handleChange, handleSubmit } = useForm(initialValues, login);
  const [error, setError] = React.useState(false);
  const [loadError, setLoadError] = React.useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    params.get('signup') ? setEnableSignup(true) : setEnableSignup(false);
    setLoadError(false);
  }, []);

  function login() {
    let data = {
      username: fields.username,
      password: fields.password,
    };

    let formData = new FormData();
    formData.append('username', fields.username);
    formData.append('password', fields.password);

    fetch(Config.serverUrl + '/login', {
      method: 'POST',
      body: formData,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.access_token) {
          auth.dispatch({
            type: 'LOGIN',
            payload: {
              user: fields.username,
              token: data.access_token,
              organization: data.organization,
              role:data.role
            },
          });
        } else {
          setError(true);
        }
      })
      .catch((error) => console.error(error));
  }

  return (
    <Grid container spacing={2} justify='center' data-test='component-signin'>
      <Grid
        item
        lg={8}
        md={8}
        sm={11}
        xs={11}
        style={{ marginTop: 36, marginBottom: 2, minHeight: '600px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            justifyContent: 'center',
            maxHeight: '600px',
            height: '550px',
            width: '100%',
            overflow: 'hidden',
            margin: ' 0 auto',
          }}
        >
          <ReactPlayer
            className='react-player'
            url={
              process.env.PUBLIC_URL +
              '/videoes/Vitraya Automated Medical Verification_Covid_Pre Auth.mp4'
            }
            controls={true}
            width='100%'
            height='100%'
          />
        </div>
        {loadError === true && (
          <Typography variant='caption'>
            Error: cannot load video file
          </Typography>
        )}
      </Grid>
      <Grid
        item
        lg={3}
        md={3}
        sm={11}
        xs={11}
        style={{ border: '3px solid #efefef', marginLeft: 55, marginTop: 45 }}
      >
        {enableSignup === false ? (
          <Container component='main' maxWidth='xs'>
            <div className={classes.paper}>
              {/* <Avatar className={classes.avatar}>
                <LockOutlinedIcon />
            </Avatar>*/}

              <React.Fragment>
                <Typography component='h1' variant='h5' gutterBottom>
                  Sign in
                </Typography>

                {error && (
                  <Alert severity='error'>
                    <AlertTitle>Login Failed</AlertTitle>
                    Invalid username or password. Please try again.
                  </Alert>
                )}

                <form
                  className={classes.form}
                  noValidate
                  onSubmit={handleSubmit}
                >
                  <TextField
                    variant='outlined'
                    margin='normal'
                    required
                    fullWidth
                    autoComplete='email'
                    autoFocus
                    id='email'
                    label='User Name'
                    name='username'
                    value={fields.username}
                    onChange={handleChange}
                  />
                  <TextField
                    variant='outlined'
                    margin='normal'
                    required
                    fullWidth
                    label='Password'
                    type='password'
                    autoComplete='current-password'
                    id='password'
                    name='password'
                    value={fields.password}
                    onChange={handleChange}
                  />

                  <Button
                    type='submit'
                    fullWidth
                    variant='contained'
                    color='primary'
                    className={classes.submit}
                  >
                    Sign In
                  </Button>
                </form>
              </React.Fragment>
            </div>
          </Container>
        ) : (
          <Signup setEnableSignup={setEnableSignup} />
        )}
        {enableSignup == false && (
          <Grid item>
            <Typography variant='body2' style={{ textAlign: 'center' }}>
              {` Not a user?  `}
              <Link to='#' onClick={() => setEnableSignup(true)}>
                Sign up
              </Link>
            </Typography>
          </Grid>
        )}
      </Grid>
    </Grid>
  );
}
SignIn.propTypes = {};

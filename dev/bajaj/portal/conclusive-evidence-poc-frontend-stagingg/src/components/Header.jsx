import React from 'react';
import { useHistory} from 'react-router-dom';

import { fade, makeStyles } from '@material-ui/core/styles';
import AccountCircleIcon from '@material-ui/icons/AccountCircle';
import AppBar from '@material-ui/core/AppBar';
import Autocomplete from '@material-ui/lab/Autocomplete';
import CircularProgress from '@material-ui/core/CircularProgress';
import IconButton from '@material-ui/core/IconButton';
import Button from '@material-ui/core/Button';
import Menu from '@material-ui/core/Menu';
import MenuItem from '@material-ui/core/MenuItem';
import TextField from '@material-ui/core/TextField';
import Toolbar from '@material-ui/core/Toolbar';
import Typography from '@material-ui/core/Typography';

import { AuthContext } from '../context/auth-context';
import { CacheDispatchContext ,CacheStateContext} from '../context/cache-context';
import useApiFetch from '../hooks/useApiFetch';
import { formatDate } from '../utils/helper';


var Config = require('../config');

const useStyles = makeStyles((theme) => ({
  '@global': {
    ul: {
      margin: 0,
      padding: 0,
      listStyle: 'none',
    },
  },
  appBar: {
    borderBottom: `1px solid ${theme.palette.divider}`,
  },
  container: {
    paddingTop: theme.spacing(4),
    paddingBottom: theme.spacing(4),
  },
  toolbar: {
    flexWrap: 'wrap',
  },
  toolbarTitle: {
    flexGrow: 1,
  },
  toolbarIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: '0 8px',
    ...theme.mixins.toolbar,
  },
  link: {
    margin: theme.spacing(1, 1.5),
  },
  search: {
    position: 'relative',
    borderRadius: theme.shape.borderRadius,
    backgroundColor: fade(theme.palette.common.white, 0.15),
    '&:hover': {
      backgroundColor: fade(theme.palette.common.white, 0.25),
    },
    marginLeft: 0,
    width: '100%',
    [theme.breakpoints.up('sm')]: {
      marginLeft: theme.spacing(1),
      width: 'auto',
    },
  },
  searchIcon: {
    padding: theme.spacing(0, 2),
    height: '100%',
    position: 'absolute',
    pointerEvents: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRoot: {
    color: 'inherit',
  },
  inputInput: {
    padding: theme.spacing(1, 1, 1, 0),
    // vertical padding + font size from searchIcon
    paddingLeft: `calc(1em + ${theme.spacing(4)}px)`,
    transition: theme.transitions.create('width'),
    width: '100%',
    [theme.breakpoints.up('sm')]: {
      width: '12ch',
      '&:focus': {
        width: '20ch',
      },
    },
  },
}));

export default function Header() {
  const classes = useStyles();
  return (
    <>
      {/* Logo */}
      <Typography
        variant='h6'
        color='inherit'
        noWrap
        className={classes.toolbarTitle}
      >
        Vitraya - Conclusive Evidence Verification of medical claims (
        {Config.apiVersion})
      </Typography>

      <GlobalSearch />

      <UserIcon />
    </>
  );
}

function GlobalSearch() {
  const apiFetch = useApiFetch();
  const history = useHistory();

  const auth = React.useContext(AuthContext);
  const {
    showAnnotations=false
  } = React.useContext(CacheStateContext);

  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState('');
  const [options, setOptions] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!open) {
      setOptions([]);
      return;
    }

    if (inputValue.trim().length < 3) return;

    setLoading(true);
    apiFetch(`/claims/search`, { query: inputValue.trim() }, 'JSON')
      .then((data) => {
        const filteredData =
          data && data.filter((sdata) => sdata.status === 'ADJUDICATED');
        setOptions(filteredData);
        setLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setLoading(false);
      });
  }, [inputValue, open]);

  function handleOptionSelect(event, value) {
    value && history.replace(`/claims/${value.id}?showAnnotation=${showAnnotations}&&caseType=${value.caseType !== undefined
      ? value.caseType
      : value.case_type}`);
  }

  if (!auth.state.user) {
    return null;
  }

  return (
    <Autocomplete
      style={{ width: 500, marginRight: '30px' }}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      onChange={handleOptionSelect}
      onInputChange={(event, newInputValue) => {
        setInputValue(newInputValue);
      }}
      getOptionSelected={(option, value) =>
        option &&
        value &&
        option.name &&
        value.name &&
        option.name.trim() === value.name.trim()
      }
      getOptionLabel={(option) =>
       
        option.referenceClaimId
      }
      renderOption={(option)=>
         
        `${option.referenceClaimId} - ${formatDate(option.lastModifiedOn)}`        
      }
      options={options}
      loading={loading}
      renderInput={(params) => (
        
        <TextField
          {...params}
          label='Search Claims'
          variant='standard'
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <React.Fragment>
                {loading ? (
                  <CircularProgress color='inherit' size={20} />
                ) : null}
                {params.InputProps.endAdornment}
              </React.Fragment>
            ),
          }}
        />
      )}
    />
  );
}

function UserIcon() {
  const auth = React.useContext(AuthContext);
  const cacheDispatch = React.useContext(CacheDispatchContext);

  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = async() => {
    const token = auth.state.token || localStorage.getItem("token");

    if(!token){
      console.warn("No Token Found, Redirecting to login...");
      auth.dispatch({ type: 'LOGOUT' });
      cacheDispatch({ type: 'CLEAR' });
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      handleClose();
      return;
    }



  try {
    const response = await fetch(`${Config.serverUrl}/logout`, {
      method: "POST",
      headers: {
        'Authorization': `Bearer ${token}`,
        "Content-Type": "application/json", 
      },
      body: JSON.stringify({})
    });


    if (response.ok) {
        // removing authentication data after loggedout
      auth.dispatch({ type: "LOGOUT" });
      cacheDispatch({ type: "CLEAR" }); 
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      console.log("Logout Successfully");
    } else {
      console.log("Logout Failed", await response.json());
    }
  }
  catch (error) {
    console.log("Error Occuring", error);
  };
  handleClose();
};

  if (!auth.state.user) {
    return null;
  }

  return (
    <>
      <IconButton
        color='inherit'
        aria-controls='login-user'
        aria-haspopup='true'
        onClick={handleClick}
      >
        <AccountCircleIcon />
      </IconButton>
      <Typography>{auth.state.user}</Typography>
      <Menu
        id='login-user'
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
        getContentAnchorEl={null}
        elevation={0}
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleClose}
      >
        <MenuItem onClick={handleLogout}>Logout</MenuItem>
      </Menu>
    </>
  );
}

import { makeStyles, createMuiTheme } from '@material-ui/core/styles';
import { green, red, blue } from '@material-ui/core/colors';

export const chipColorTheme = createMuiTheme({
  palette: {
    primary: {
      main: green[500],
    },
    secondary: {
      main: red[500],
    },
  },
});

const popperStyle = (theme) => ({
  /*Mouse click PopOver css*/
  ul: {
    listStyleType: 'none !important',
  },
  popover: {
    pointerEvents: 'none',
  },
  paper: {
    maxWidth: 400,
    minHeight: 200,
    overflow: 'auto',
    padding: theme.spacing(3),
    margin: theme.spacing(1),
  },

  popper: {
    zIndex: 1,
    '&[x-placement*="bottom"] $arrow': {
      top: 0,
      left: 0,
      marginTop: '-0.9em',
      width: '3em',
      height: '1em',
      '&::before': {
        borderWidth: '0 1em 1em 1em',
        borderColor: `transparent transparent ${theme.palette.background.paper} transparent`,
      },
    },
  },
  arrow: {
    position: 'absolute',
    fontSize: 7,
    width: '3em',
    height: '3em',
    '&::before': {
      content: '""',
      margin: 'auto',
      display: 'block',
      width: 0,
      height: 0,
      borderStyle: 'solid',
    },
  },
  small: {
    width: theme.spacing(3),
    height: theme.spacing(3),
    fontSize: 10,
    fontWeight: 900,
  },
  medium: {
    width: theme.spacing(4),
    height: theme.spacing(4),
    fontSize: 14,
    fontWeight: 900,
  },
  /* Delete Dialog Css*/

  dialogContainer: {
    minWidth: 500,
    padding: 10,
  },
  dialogHeader: {
    minWidth: 500,
  },

  root: {
    width: '100%',
  },
  button: {
    marginRight: theme.spacing(1),
  },
  instructions: {
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1),
  },

  paper: {
    height: '75%',
  },

  radio: {
    '&$checked': {
      color: '#4B8DF8',
    },
  },

  chipDeleteDisplay: {
    //borderRadius: '5px !important',
    minWidth: '20px !important',
    marginBottom: 10,
    marginRight: 8,
    fontSize: 14,
    border: '1px solid #',
    color: 'red',
    textDecoration: 'line-through',
  },

  overridesChipdisplay: {
    fontSize: 10,
    border: '1px solid #',
    minWidth: '20px !important',
  },

  textColorChange: {
    '&:hover': {
      color: '#3f50b5',
      cursor: ' pointer',
    },

    chipDisplay: {
      //borderRadius: '5px !important',
      minWidth: '20px !important',
      marginBottom: 10,
      marginRight: 8,
      fontSize: 14,
      border: '1px solid #',
      marginTop: 5,
    },
  },

  textFormatHeader: {
    fontSize: 14,
    fontWeight: 500,
    opacity: '0.5',
  },
  linkText: {
    color: '#3f50b5',
    '&:hover': {
      cursor: ' pointer',
      textDecoration: 'underline',
    },
  },

  checked: {},
});

export default makeStyles(popperStyle);

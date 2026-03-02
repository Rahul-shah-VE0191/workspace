import { makeStyles, createMuiTheme } from '@material-ui/core/styles';
import { green, red, blue } from '@material-ui/core/colors';

export const colorTheme = createMuiTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#1976d2',
    },
  },
});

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

const indexStyle = (theme) => ({
  mark: {
    backgroundColor: blue[100],
    color: 'black',
  },
  input: {
    marginLeft: theme.spacing(1),
    flex: 1,
  },
  iconButton: {
    padding: 10,
  },
  radio: {
    '&$checked': {
      color: '#4B8DF8',
    },
  },
  iconHover: {
    '&:hover': {
      cursor: 'pointer',
    },
  },
  checked: {},
});

export default makeStyles(indexStyle);

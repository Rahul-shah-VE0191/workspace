import { makeStyles } from '@material-ui/core/styles';
import styles from '../style';

const indexStyle = (theme) => ({
  ...styles(theme),
  root: {
    width: '100%',
  },
  container: {
    maxHeight: 440,
  },
  paper: {
    padding: theme.spacing(4),
    display: 'flex',
    // overflow: 'auto',
    flexDirection: 'column',
    'margin-top': '10px',
  },
  row: {
    'text-decoration': 'none',
    '&:hover': {
      cursor: 'pointer',
    },
  },
  searchClear: {
    'margin-top': '15px',
  },

  scrollBar: {
    '&::-webkit-scrollbar': {
      width: '0.4em',
    },
    '&::-webkit-scrollbar-track': {
      '-webkit-box-shadow': 'inset 0 0 6px rgba(0,0,0,0.00)',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: 'rgba(0,0,0,.1)',
      outline: '1px solid slategrey',
    },
  },
  small: {
    width: theme.spacing(3),
    height: theme.spacing(3),
    fontSize: 10,
    fontWeight: 900,
  },

  iconHover: {
    '&:hover': {
      cursor: 'pointer',
    },
  },
  selectedRow: {
    'background-color': 'rgba(0, 0, 0, 0.08)',
  },
});

export default makeStyles(indexStyle);

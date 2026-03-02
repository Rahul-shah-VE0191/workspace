import { makeStyles, createMuiTheme } from '@material-ui/core/styles';
import { green, red, blue } from '@material-ui/core/colors';
import styles from '../style';

export const colorTheme = createMuiTheme({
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
  ...styles(theme),
  cardRoot: {
    width: '80%',
    minHeight: 250,
    padding: '20px 60px',
    
  },

  chipDisplay: {
    //borderRadius: '5px !important',
    minWidth: '20px !important',
    marginBottom: 10,
    marginRight: 8,
    fontSize: 14,
    border: '1px solid #',
  },

  heading: {
    fontSize: theme.typography.pxToRem(15),
    flexBasis: '100%',
    flexShrink: 0,
  },

  secondaryHeading: {
    fontSize: theme.typography.pxToRem(15),
  },
  expanded: {
    margin: '0 auto',
  },
  linkText: {
    color: '#304ffe',
    textDecoration: 'underline',
    cursor: 'pointer',
    paddingBottom: 5,
  },

  divider: {
    background: '#bdbdbd',
    height: '1px',
  },

  accordionStyle: {
    border: '1px solid #bdbdbd',
    boxShadow: 'none',
    margin: '0px !important',
    '&:not(:last-child)': {
      borderBottom: 0,
    },
    '&:before': {
      display: 'none',
    },
    '&$expanded': {
      margin: '0px',
    },
  },
  accordionSummaryStyle: {
    backgroundColor: '#fff !important',
    '&$focused': {
      backgroundColor: '#fff !important',
    },
  },

  accordionHeaderStyle: {
    borderLeft: `5px solid #2196f3`,
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: 10,
    marginLeft: 0,
    marginTop: 0,
    borderRadius: 3,
    borderRight: '1px solid #efefef',
  },

  textColorChange: {
    '&:hover': {
      color: '#3f50b5',
      cursor: ' pointer',
    },
  },

  textFormatHeader: {
    fontSize: 14,
    fontWeight: 500,
    opacity: '0.5',
  },
  radio: {
    '&$checked': {
      color: '#4B8DF8',
    },
  },
  checked: {},
});

export default makeStyles(indexStyle);

import { fade, makeStyles, createMuiTheme } from '@material-ui/core/styles';

const indexStyle = (theme) => ({
  lineStyle: {
    position: 'relative',
    '&:before': {
      pointerEvents: 'none',
      content: '""',
      position: 'absolute',
      width: 19,
      top: 20,

      borderBottom: `1px dashed ${fade(theme.palette.text.primary, 0.4)}`,
    },
  },
  nodeIDStyle: {
    position: 'relative',
    '&:before': {
      pointerEvents: 'none',
      content: '""',
      position: 'absolute',
      width: 20,
      top: 5,

      //borderBottom: `1px dashed ${fade(theme.palette.text.primary, 0.4)}`,
    },
  },

  booleanText: { color: '#3f50b5' },
  linkText: {
    color: '#3f50b5',
    '&:hover': {
      cursor: ' pointer',
      textDecoration: 'underline',
    },
  },
});
export default makeStyles(indexStyle);

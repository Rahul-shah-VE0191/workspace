import React, { Fragment } from 'react';

import RedoIcon from '@material-ui/icons/Redo';
import UndoIcon from '@material-ui/icons/Undo';
import Style from './style';
import { Typography, Grid } from '@material-ui/core';
function AliasResetUndoComponent(props) {
  const { undoRedoList = [], undoRedoIndex } = props;
  const classes = Style();

  return (
    <Fragment>
      <Typography
        variant='body2'
        display='inline'
        style={{
          verticalAlign: 'middle',
          display: 'inline-flex',
          marginRight: 10,
          color: `${
            (undoRedoList && undoRedoList.length <= 0) ||
            (undoRedoList && undoRedoList.length - 1 === undoRedoIndex) ||
            undoRedoIndex === 10
              ? '#bdbdbd'
              : ''
          }`,
        }}
        className={classes.textColorChange}
        onClick={() =>
          ((undoRedoList && undoRedoList.length - 1 >= undoRedoIndex) ||
            undoRedoIndex === 'none') &&
          props.setUndoRedoIndex(
            undoRedoIndex === 10 || undoRedoList.length - 1 === undoRedoIndex
              ? undoRedoIndex
              : undoRedoIndex === 'none'
              ? 1
              : undoRedoIndex + 1
          )
        }
      >
        <UndoIcon />
        {`Undo`}
      </Typography>

      <Typography
        variant='body2'
        display='inline'
        style={{
          verticalAlign: 'middle',
          display: 'inline-flex',
          marginRight: 10,
          color: `${
            (undoRedoList && undoRedoList.length <= 0) ||
            undoRedoIndex === 'none' ||
            undoRedoIndex === 0
              ? '#bdbdbd'
              : ''
          }`,
        }}
        className={classes.textColorChange}
        onClick={() =>
          props.setUndoRedoIndex(
            undoRedoIndex === 0
              ? undoRedoIndex
              : undoRedoIndex === 'none'
              ? 0
              : undoRedoIndex - 1
          )
        }
      >
        <RedoIcon />
        {`Redo`}
      </Typography>

      <Typography
        variant='body2'
        display='inline'
        className={classes.textColorChange}
        onClick={() => {
          props.handleResetClick();
        }}
      >{`Reset`}</Typography>
    </Fragment>
  );
}
export default AliasResetUndoComponent;

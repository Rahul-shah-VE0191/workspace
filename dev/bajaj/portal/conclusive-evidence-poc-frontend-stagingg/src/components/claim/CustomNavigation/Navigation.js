import React, { Fragment, useState, useEffect } from 'react';
import ArrowForwardIosIcon from '@material-ui/icons/ArrowForwardIos';
import ArrowBackIosIcon from '@material-ui/icons/ArrowBackIos';
import ZoomInIcon from '@material-ui/icons/ZoomIn';
import ZoomOutIcon from '@material-ui/icons/ZoomOut';
import { Typography, Grid, TextField, Paper } from '@material-ui/core';

const CustomPrevButton = (props) => {
  const { index, pages, handlePrevClick } = props;
  if (index === 1 || index === 0)
    return <ArrowBackIosIcon fontSize='small' color='disabled' />;

  return (
    <h3
      style={{
        cursor: 'pointer',
        display: 'inline-block',
        marginRight: 24,
        marginTop: 0,
      }}
      onClick={handlePrevClick}
    >
      <ArrowBackIosIcon fontSize='small' />
    </h3>
  );
};

const CustomNextButton = (props) => {
  const { index, pages, handleNextClick } = props;

  if (Number(index) >= Number(pages))
    return <ArrowForwardIosIcon fontSize='small' color='disabled' />;

  return (
    <h3
      style={{
        cursor: 'pointer',
        display: 'inline-block',
        marginLeft: 24,
        marginTop: 0,
      }}
      onClick={handleNextClick}
    >
      <ArrowForwardIosIcon fontSize='small' />
    </h3>
  );
};

const CustomPageChange = (props) => {
  const {
    index = 1,
    pages,
    handleCustomPageChange,
    handleCustomPageEmpty,
  } = props;

  return (
    <Typography variant='subtitle2'>
      Page{' '}
      <TextField
        label=''
        value={index}
        inputProps={{ min: 1, style: { textAlign: 'center' } }}
        size='small'
        style={{
          width: '3ch',
          height: '5px',
          minHeight: 5,
          marginRight: 10,
        }}
        onChange={handleCustomPageChange}
        onBlur={handleCustomPageEmpty}
      />{' '}
      of {pages}
    </Typography>
  );
};

const CustomZoomIn = (props) => {
  const { scale, handleZoomInClick } = props;
  const pageSize = Math.floor((scale / 2) * 100);
  return (
    <React.Fragment>
      <Grid item container direction='row'>
        <Grid item>
          <h3
            style={{
              cursor: 'pointer',
              display: 'inline-block',
              marginLeft: 24,
              marginTop: 0,
            }}
            onClick={handleZoomInClick}
          >
            <ZoomInIcon fontSize='small' />
          </h3>
        </Grid>
        <Grid item style={{ marginLeft: 20 }}>
          <Typography variant='subtitle1'>{`${pageSize}%`}</Typography>
        </Grid>
      </Grid>
    </React.Fragment>
  );
};
const CustomZoomOut = (props) => {
  const { handleZoomOutClick } = props;

  return (
    <h3
      style={{
        cursor: 'pointer',
        display: 'inline-block',
        marginLeft: 24,
        marginTop: 0,
      }}
      onClick={handleZoomOutClick}
    >
      <ZoomOutIcon fontSize='small' />
    </h3>
  );
};
const Navigation = (props) => {
  const {
    index = 1,
    pages,
    setAlertMessage,
    setCurrentIndex,
    setScale,
    currentIndex,
    scale,
  } = props;
  //const classes = Style();
  const handlePrevClick = () => {
    setCurrentIndex(Number(index) - 1);
  };

  const handleNextClick = () => {
    setCurrentIndex(Number(index) + 1);
  };

  const handleCustomPageChange = (e) => {
    const customIndex = e.target.value;
    customIndex !== '' &&
    (isNaN(customIndex) || customIndex <= 0 || customIndex > pages)
      ? customIndex >= pages
        ? setAlertMessage('Page Number cant be greater than total pages.')
        : setAlertMessage('Enter Valid Number')
      : setCurrentIndex(customIndex);
  };

  const handleCustomPageEmpty = (e) => {
    const pageIndex = e.target.value;
    pageIndex === '' && setCurrentIndex(Number(1));
  };

  const handleZoomInClick = () => {
    if (scale === 2.0) return;
    setScale(scale + 0.5);
  };
  const handleZoomOutClick = () => {
    if (scale === 0.5) return;
    setScale(scale - 0.5);
  };

  return (
    <Paper
      elevation={0}
      style={{
        height: 50,
        width: '100%',
        backgroundColor: '#eeeee',
        position: 'sticky',

        top: 0,
        zIndex: 1,
      }}
    >
      <Grid container direction='row' justify='space-evenly'>
        <Grid
          item
          xs
          container
          direction='row'
          style={{ paddingLeft: 10, paddingTop: 10 }}
        >
          <Grid item>
            <CustomPrevButton
              index={index}
              pages={pages}
              handlePrevClick={handlePrevClick}
            />
          </Grid>
          <Grid item>
            <CustomPageChange
              index={index}
              pages={pages}
              handleCustomPageChange={handleCustomPageChange}
              handleCustomPageEmpty={handleCustomPageEmpty}
            />
          </Grid>
          <Grid item>
            <CustomNextButton
              index={index}
              pages={pages}
              handleNextClick={handleNextClick}
            />
          </Grid>
        </Grid>
        <Grid
          item
          xs
          container
          direction='row'
          justify='flex-end'
          style={{ paddingTop: 10, marginRight: 10 }}
        >
          <Grid item>
            <CustomZoomIn
              index={index}
              scale={scale}
              handleZoomInClick={handleZoomInClick}
            />
          </Grid>
          <Grid item>
            <CustomZoomOut
              index={index}
              pages={pages}
              handleZoomOutClick={handleZoomOutClick}
            />
          </Grid>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default Navigation;

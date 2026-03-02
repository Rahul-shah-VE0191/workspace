import React, { Fragment, useEffect } from 'react';
import Popper from '@material-ui/core/Popper';
import { Paper } from '@material-ui/core';
import Style from './style';
import ClickAwayListener from '@material-ui/core/ClickAwayListener';
import {
  CacheStateContext,
  CacheDispatchContext,
} from '../../../context/cache-context';

import Avatar from '@material-ui/core/Avatar';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import Divider from '@material-ui/core/Divider';
import ListItemText from '@material-ui/core/ListItemText';
import ListItemAvatar from '@material-ui/core/ListItemAvatar';
import { Typography, Grid } from '@material-ui/core';

import FormTextArea from '../FormComponents/FormTextArea';
import EditIcon from '@material-ui/icons/Edit';

import DeleteIcon from '@material-ui/icons/Delete';
import IconButton from '@material-ui/core/IconButton';
import FormButton from '../../atoms/FormComponents/FormButton';

function ErrorHeaderDisplay(props) {
  const {
    viewError,
    editError = false,
    handleEditComment,
    handleDelete,
  } = props;

  const { selectedErrorHeader = {}, selectedErrorData = {} } =
    React.useContext(CacheStateContext);

  const classes = Style();

  return (
    <Fragment>
      <Grid
        item
        xs={9}
        container
        direction='row'
        justify='flex-start'
        spacing={1}
      >
        <Grid item xs={2}>
          <Avatar
            className={classes.medium}
            style={{
              backgroundColor: `${selectedErrorHeader.color}`,
              // backgroundColor: 'red',
              color: 'black',
            }}
          >
            {selectedErrorHeader.iconText}
          </Avatar>
        </Grid>
        <Grid item xs={10}>
          <Typography variant='h6'>{selectedErrorHeader.category}</Typography>
        </Grid>
      </Grid>
      {viewError === true && (
        <Grid
          item
          xs={3}
          container
          direction='row'
          justify='flex-end'
          spacing={1}
        >
          <Grid item>
            {editError !== true && (
              <IconButton
                size='small'
                onClick={() => handleEditComment(selectedErrorData)}
              >
                <EditIcon fontSize='small' style={{ cursor: 'pointer' }} />
              </IconButton>
            )}
          </Grid>
          <Grid item>
            <IconButton size='small' onClick={() => handleDelete()}>
              <DeleteIcon fontSize='small' />
            </IconButton>
          </Grid>
        </Grid>
      )}
    </Fragment>
  );
}

function ViewError(props) {
  const { selectedErrorData = {} } = React.useContext(CacheStateContext);
  //TODO: Handling only one comment, Multiple comment then need to change this.
  return (
    <Fragment key={`errorData_${selectedErrorData.key}`}>
      {selectedErrorData &&
        selectedErrorData.comment &&
        selectedErrorData.comment.length > 0 && (
          <Grid item xs={12} style={{ padding: 15 }}>
            <Typography style={{ minWidth: 300 }}>
              {selectedErrorData.comment[0].text}
            </Typography>
          </Grid>
        )}
    </Fragment>
  );
}

function EditCreateError(props) {
  const {
    errorDetails = '',
    setErrorDetails,
    setDeleteError,
    createError = null,
  } = props;
  useEffect(() => {
    setDeleteError(false);
  }, []);

  useEffect(() => {
    createError === true && setErrorDetails('');
  }, [createError]);

  return (
    <FormTextArea
      id='errorText'
      placeholder='Enter details'
      setInputValue={setErrorDetails}
      inputValue={errorDetails}
    />
  );
}

function MouseClickPopUp(props) {
  const classes = Style();
  const anchorRef = React.useRef(null);

  // const [arrowRef, setArrowRef] = React.useState(null);
  // const [arrow, setArrow] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const [openMenu, setOpenMenu] = React.useState(true);
  const [errorDetails, setErrorDetails] = React.useState('');
  const [editError, setEditError] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState(false);
  const {
    errorMenuList = [],
    claimsErrorData = {},
    adjudicationDetails = {},
    selectedErrorData = {},
    selectedErrorHeader = {},
  } = React.useContext(CacheStateContext);

  const {
    children,
    placement,

    viewError,
    keyword = '',
    keywordModule = '',
    currentProcedureCode = '',

    moduleErrorData,
  } = props;

  useEffect(() => {
    if (Object.keys(selectedErrorData).length <= 0) return;
    const selectedHeader = errorMenuList.find(
      (item) => item.id === selectedErrorData.category
    );
    cacheDispatch({
      type: 'SET_SELECTED_ERROR_HEADER',
      payload: selectedHeader,
    });
  }, [selectedErrorData]);

  useEffect(() => {
    deleteError === true && handleSubmit();
  }, [deleteError]);
  const id = open ? 'mouse-click-popover' : undefined;

  const handlePopUpClose = () => {
    setEditError(false);
    setErrorDetails('');
    setOpenMenu(true);
    setOpen((prevOpen) => !prevOpen);
  };
  const handlePopUpOpen = (e) => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClickAway = () => {
    setOpen((prevOpen) => !prevOpen);
    setErrorDetails('');
    setOpenMenu(true);
    setEditError(false);
  };

  const handleMenuClick = (header) => {
    setOpenMenu(false);
    //setEditError(true);
    cacheDispatch({
      type: 'SET_SELECTED_ERROR_HEADER',
      payload: header,
    });
  };
  const handleEditComment = (data) => {
    setEditError(true);
    data.comment.map((comments, i) => setErrorDetails(comments.text));
  };

  const handleDelete = () => {
    setDeleteError(true);
  };

  //Note-Backend dependency that when adding a comment to particular keyword, still entire object set need to be updated.
  const handleUpdateAllDataBeforeAdd = (samp) => {
    let annotationData = samp;

    if (
      (annotationData && annotationData.initial === true) ||
      Object.keys(annotationData).length <= 0
    )
      return;
    //mapping through the annotationData and find the modules which have errorData and map to adjudication details and update the id to ots corresponding keyword and category name
    Object.entries(annotationData.annotation).map((annotationData) => {
      Object.entries(annotationData[1]).map((annotationField) => {
        if (
          typeof annotationField[1] !== 'string' &&
          typeof annotationField[1] !== 'boolean'
        ) {
          if (annotationField[1].length > 0) {
            Object.entries(adjudicationDetails).map((adjData, i) => {
              Object.entries(adjData[1]).map((fields, indie) => {
                if (
                  annotationField[0] === fields[0] &&
                  fields[1].length > 0 &&
                  annotationField[1].length > 0
                )
                  annotationField[1].map((annotation, ind) => {
                    if (fields[1][`${annotation.keyword}`]) {
                      const filterMenuList = errorMenuList.find(
                        (item) => item.id === annotation.category
                      );
                      const commentText = annotation.comment.map(
                        (commentArray) => commentArray.text
                      );

                      annotation.keyword =
                        fields[1][`${annotation.keyword}`].name;
                      annotation.category = filterMenuList.category;
                      annotation.comment = commentText;
                    }
                  });
              });
            });
          }
        }
      });
    });
  };

  const handleDataUpdate = () => {
    let filterKeywordData = handleUpdateAllDataBeforeAdd(claimsErrorData);

    if (editError === true && deleteError === false) {
      filterKeywordData =
        claimsErrorData.annotation[`${currentProcedureCode}`][
          `${keywordModule}`
        ];

      filterKeywordData.find(
        (data) => selectedErrorData.keyword === data.keyword
      ).comment = [errorDetails.trim()];
    } else if (deleteError === true) {
      filterKeywordData =
        claimsErrorData.annotation[`${currentProcedureCode}`][
          `${keywordModule}`
        ];
      return filterKeywordData.filter(
        (data) => selectedErrorData.keyword !== data.keyword
      );
    } else {
      filterKeywordData = [
        ...claimsErrorData.annotation[`${currentProcedureCode}`][
          `${keywordModule}`
        ],
        {
          keyword: keyword,
          category: selectedErrorHeader.category.trim(),
          comment: [errorDetails.trim()],
        },
      ];
    }
    return filterKeywordData;
  };

  const handleSubmit = () => {
    const requestType = moduleErrorData.length > 0;

    const submitData = handleDataUpdate();
    const errorDetailsData = {
      ...claimsErrorData,
      annotation: {
        ...claimsErrorData.annotation,
        [`${currentProcedureCode}`]: {
          ...claimsErrorData.annotation[`${currentProcedureCode}`],
          [`${keywordModule}`]: [...submitData],
        },
      },
    };

    props.handlePopupSubmit(errorDetailsData, requestType);
    setOpen((prevOpen) => !prevOpen);
    setEditError(false);
    setOpenMenu(true);
  };

  return (
    <React.Fragment>
      <span
        aria-describedby={id}
        style={{ cursor: 'pointer' }}
        onClick={handlePopUpOpen}
        ref={anchorRef}
      >
        {children}
      </span>
      <Popper
        id={id}
        open={open}
        anchorEl={anchorRef.current}
        disablePortal={false}
        transition
        placement={placement}
        className={classes.popper}
        style={{ minWidth: `${openMenu === true ? '' : '460px'}` }}
      >
        <ClickAwayListener onClickAway={handleClickAway}>
          <Paper elevation={2} className={`${classes.paper}`}>
            {openMenu === true && viewError === false ? (
              <List>
                {errorMenuList &&
                  errorMenuList.map((tData, index) => {
                    return (
                      <Fragment key={`menu_${index}`}>
                        <ListItem
                          alignItems='flex-start'
                          onClick={() => handleMenuClick(tData)}
                          style={{ cursor: 'pointer' }}
                          key={`key_${index}`}
                          ContainerComponent='div'
                        >
                          <ListItemAvatar>
                            <Avatar
                              className={classes.small}
                              style={{
                                backgroundColor: `${tData.color}`,
                                color: 'black',
                              }}
                            >
                              {tData.iconText}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText primary={tData.category} />
                        </ListItem>
                        {errorMenuList.length - 1 !== index && <Divider />}
                      </Fragment>
                    );
                  })}
              </List>
            ) : (
              <Fragment>
                <Grid container direction='column' spacing={2}>
                  {moduleErrorData &&
                  moduleErrorData.length > 0 &&
                  selectedErrorData &&
                  viewError === true ? (
                    <Fragment>
                      <Grid
                        item
                        xs
                        container
                        direction='row'
                        justify='space-between'
                        style={{ minWidth: 350 }}
                      >
                        <ErrorHeaderDisplay
                          viewError={viewError}
                          editError={editError}
                          handleEditComment={handleEditComment}
                          handleDelete={handleDelete}
                        />
                        {editError === true ? (
                          <EditCreateError
                            errorDetails={errorDetails}
                            setErrorDetails={setErrorDetails}
                            setDeleteError={setDeleteError}
                          />
                        ) : (
                          <ViewError />
                        )}
                      </Grid>
                    </Fragment>
                  ) : (
                    <Fragment>
                      <ErrorHeaderDisplay
                        viewError={viewError}
                        editError={editError}
                        handleEditComment={handleEditComment}
                      />
                      <EditCreateError
                        errorDetails={errorDetails}
                        setErrorDetails={setErrorDetails}
                        setDeleteError={setDeleteError}
                        createError={true}
                      />
                    </Fragment>
                  )}

                  <Grid item container direction='row' justify='flex-end'>
                    {(viewError !== true || editError === true) && (
                      <Fragment>
                        <Grid item>
                          <FormButton
                            buttonText='Cancel'
                            color='default'
                            handleButtonClick={handlePopUpClose}
                          />
                        </Grid>
                        <Grid item style={{ marginLeft: 10 }}>
                          <FormButton
                            buttonText='Save'
                            handleButtonClick={handleSubmit}
                            disabled={errorDetails.length <= 0}
                          />
                        </Grid>
                      </Fragment>
                    )}
                  </Grid>
                </Grid>
              </Fragment>
            )}
          </Paper>
        </ClickAwayListener>
      </Popper>
    </React.Fragment>
  );
}

export default MouseClickPopUp;

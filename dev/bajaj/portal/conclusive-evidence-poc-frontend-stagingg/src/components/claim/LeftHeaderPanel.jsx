import React, { useEffect, Fragment } from 'react';
import MuiAccordion from '@material-ui/core/Accordion';
import {
  AccordionSummary,
  AccordionDetails,
  Typography,
  Divider,
} from '@material-ui/core';
import { withStyles } from '@material-ui/core/styles';
import { Link, useLocation } from 'react-router-dom';

const Accordion = withStyles({
  root: {
    border: '0px',
    boxShadow: 'none',
    '&:not(:last-child)': {
      borderBottom: 0,
    },
    '&:before': {
      display: 'none',
    },
    '&$expanded': {
      margin: 'auto',
    },
  },
  expanded: {},
})(MuiAccordion);

function LeftHeaderPanel(props) {
  const { state } = useLocation();
  const accordianName =
    (state !== undefined && state && state.name) || props.selectedHeader;
  const {
    accordionHeaderList = [],
    fontVariant = 'body2',
    name = 'Panel',
    selectedHeader = '',
  } = props;

  const handleHeaderTextClick = (i, headerText) => {
    props.handleSelectedHeader(`${name}_${i}`, headerText);
  };

  return (
    <Fragment>
      {accordionHeaderList.length > 0 &&
        accordionHeaderList.map((headerText, i) => {
          return (
            <Accordion key={i} expanded={accordianName === `${name}_${i}`}>
              <Link
                to={{
                  pathname: `/${headerText.id}`,
                  state: {
                    headerText: headerText,
                    name: `${name}_${i}`,
                  },
                }}
                style={{ textDecoration: 'none', color: 'black' }}
                onClick={() => {
                  handleHeaderTextClick(i, headerText);
                }}
              >
                <AccordionSummary
                  aria-controls='panel1a-content'
                  style={{
                    backgroundColor: `${
                      accordianName === `${name}_${i}` ? '#eeeeee' : '#fff'
                    }`,
                    cursor: 'pointer',
                  }}
                  id='panel1a-header'
                >
                  <Typography variant={`${fontVariant}`}>
                    {headerText.title}
                  </Typography>
                </AccordionSummary>
              </Link>
              {accordianName === `${name}_${i}` && <Divider />}
            </Accordion>
          );
        })}
    </Fragment>
  );
}

export default LeftHeaderPanel;

export const findByTestAttr = (wrapper, value) => {
  return wrapper.find(`[data-test='${value}']`);
};

export const findByField = (wrapper, value) => {
  return wrapper.find(value);
};

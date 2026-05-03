 export const failureState = {
  shouldFail: false,
};

export const toggleFailureMode = (value) => {
  failureState.shouldFail = value;
};

export const isFailureModeOn = () => {
  return failureState.shouldFail;
};
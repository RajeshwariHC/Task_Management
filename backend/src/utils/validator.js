exports.handleValidation = (result, res) => {
  if (result.error) {
    res.status(400).json({ error: result.error.details[0].message });
    return false;
  }
  return true;
};

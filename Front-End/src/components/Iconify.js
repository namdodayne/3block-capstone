import PropTypes from 'prop-types';
// icons
import { Icon, addCollection } from '@iconify/react';
// Icons used by the app, bundled so they render offline (regenerate if you add icons).
import iconBundle from './iconify-bundle.json';
// @mui
import { Box } from '@mui/material';

iconBundle.forEach((set) => addCollection(set));

// ----------------------------------------------------------------------

Iconify.propTypes = {
  icon: PropTypes.oneOfType([PropTypes.element, PropTypes.string]),
  sx: PropTypes.object,
};

export default function Iconify({ icon, sx, ...other }) {
  return <Box component={Icon} icon={icon} sx={{ ...sx }} {...other} />;
}

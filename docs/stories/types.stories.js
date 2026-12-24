import AreaExample from '../src/examples/area-example.js';

export default { title: 'Types' };

export const Area = {
  args: { enabled: true },
  render: (args) => {
    return AreaExample(args);
  },
};

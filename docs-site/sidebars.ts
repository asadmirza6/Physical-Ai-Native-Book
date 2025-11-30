import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    'intro', // Main book introduction
    {
      type: 'category',
      label: 'Module 1: The Robotic Nervous System (ROS 2)',
      collapsible: true, // Make it collapsible
      collapsed: false,  // Start expanded
      link: {
        type: 'doc',
        id: 'module-1/intro',
      },
      items: [
        'module-1/ros2-basics',
        'module-1/nodes-topics-services',
        'module-1/python-rclpy',
        'module-1/urdf-humanoids',
      ],
    },
    {
      type: 'category',
      label: 'Tutorial Basics',
      link: {
        type: 'generated-index', // Link to an index page for this category
      },
      items: [
        'tutorial-basics/create-a-document',
        'tutorial-basics/create-a-blog-post',
        'tutorial-basics/create-a-page',
        'tutorial-basics/markdown-features',
        'tutorial-basics/deploy-your-site',
        'tutorial-basics/congratulations',
      ],
    },
    {
      type: 'category',
      label: 'Tutorial Extras',
      link: {
        type: 'generated-index',
      },
      items: [
        'tutorial-extras/manage-docs-versions',
        'tutorial-extras/translate-your-site',
      ],
    },
  ],
};

export default sidebars;
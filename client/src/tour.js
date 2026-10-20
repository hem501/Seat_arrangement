import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

export function startTour(setActiveTab) {
  // Ensure we are on the main Plan tab first
  if (setActiveTab) {
    setActiveTab('PLAN');
  }

  // Small delay to allow DOM elements to be ready
  setTimeout(() => {
    const driverObj = driver({
      showProgress: true,
      animate: true,
      allowClose: true,
      overlayColor: 'rgba(0, 0, 0, 0.78)',
      nextBtnText: 'Next →',
      prevBtnText: '← Back',
      doneBtnText: 'Finish Tour 🚀',
      steps: [
        {
          element: '#tour-brand',
          popover: {
            title: '🎓 VPPCOE Exam Seating Portal',
            description:
              'Welcome! This system automates university exam seating using dual-branch interleaving (CE & IT side-by-side) and serpentine column traversal powered by Spring Boot & MongoDB Atlas.',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: '#tour-mongo-badge',
          popover: {
            title: '🍃 Live MongoDB Atlas Database',
            description:
              'Shows real-time connection status with MongoDB Atlas. All 290 students across 4 departments (CO, IT, AI, ECS) are synchronized dynamically.',
            side: 'bottom',
            align: 'end',
          },
        },
        {
          element: '#tour-nav-tabs',
          popover: {
            title: '📑 Application Navigation Tabs',
            description:
              'Quickly navigate between: <b>1. Serpentine Seating Plan</b>, <b>2. Official Print Layout</b> (VPPCOE exam sheets), and <b>3. Student Database</b> (MongoDB Explorer).',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '#tour-analytics-bar',
          popover: {
            title: '📊 Real-Time Analytics & Space-Saver',
            description:
              'Monitors eligible students, allocated seats, benches used, and classroom utilization. Highlights any dynamic branch substitution when one branch finishes earlier!',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '#tour-plan-generator',
          popover: {
            title: '⚙️ Exam Configuration Panel',
            description:
              'Select the Exam Type, customize participating departments and subjects (e.g., CO-A DBMS & IT-A WT), and configure classroom dimensions (Rows × Columns).',
            side: 'right',
            align: 'start',
          },
        },
        {
          element: '#tour-generate-btn',
          popover: {
            title: '⚡ 1-Click Seating Engine Generator',
            description:
              'Click this button to execute the Spring Boot algorithm. It interleaves students side-by-side and partitions them into classrooms in a serpentine pattern.',
            side: 'top',
            align: 'center',
          },
        },
        {
          element: '#tour-bench-view',
          popover: {
            title: '🪑 2-Seater Serpentine Classroom Grid',
            description:
              'Visualizes each bench with Seat 1 (CE) on the left and Seat 2 (IT) on the right. Columns alternate direction: Odd columns fill Front→Back (↓) and Even columns fill Back→Front (↑).',
            side: 'left',
            align: 'start',
          },
        },
        {
          element: '#tour-tab-print',
          popover: {
            title: '🖨️ Official Print & PDF Sheets',
            description:
              'Switch to this tab anytime to generate official college exam seating sheets with room attendance tables, supervisor sign-offs, and 1-click PDF printing.',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '#tour-tab-students',
          popover: {
            title: '👥 MongoDB Student Explorer',
            description:
              'View, filter, search, add, edit, or delete student records in MongoDB Atlas, or re-seed the raw 290 students with one click.',
            side: 'bottom',
            align: 'center',
          },
        },
      ],
    });

    driverObj.drive();
  }, 120);
}

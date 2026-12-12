import './App.css'
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import Body from './components/Body';
import Login from './components/Login';
import Profile from './components/Profile';

function App() {
  const router = createBrowserRouter([
    {
      path: '/',
      element: <Body />,
      children: [
        {
          path: 'login',
          element: <Login />
        },
        {
          path: 'profile',
          element: <Profile />
        }
      ]
    }
  ]);
  return (
    <>
      <RouterProvider router={router} />
    </>
  )
}

export default App

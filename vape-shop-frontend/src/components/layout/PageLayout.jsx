import { Header } from './Header';

export const PageLayout = ({ title, subtitle, children, actions }) => {
  return (
    <div>
      <Header title={title} subtitle={subtitle} />
      
      {actions && (
        <div className="px-8 py-4 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between">
            {actions}
          </div>
        </div>
      )}

      <div className="p-8">
        {children}
      </div>
    </div>
  );
};
import React from 'react';
import { 
  Home, 
  Key, 
  Building2, 
  Briefcase, 
  MountainSnow, 
  TrendingUp, 
  ArrowRight 
} from 'lucide-react';
import { PropertyMode } from '../types';

interface ExploreCategoriesProps {
  onSelectCategory: (mode: PropertyMode, categoryName?: string) => void;
}

export const ExploreCategories: React.FC<ExploreCategoriesProps> = ({ onSelectCategory }) => {
  const categories = [
    {
      id: 'buy',
      title: 'Buy a Home',
      subtitle: 'Find your dream home',
      mode: 'Buy' as PropertyMode,
      icon: <Home className="w-3.5 h-3.5" />,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAOAXUPOTgF_LG2lMXep1DYp-SEW94keNseBE7R5Es6yy6g8Z1SD1ILXJvwRwmWowV6nOmjMQwjsVlWsS_v0dBKl-RZrYYs515hP5jUfTvS3P8MZJ9j3LEAOnN4SNpXDDV38zl49z-NcFyLcVq8NJjsxOXklm660wEeBHLqDosEVD9L_YELoV1H385y_YnWb0oTbPCMRQFzbdN4-jnwNAoThP8nsPwM3aUauGLwIkaZyHKQsxaPLOZqlA',
    },
    {
      id: 'rent',
      title: 'Rent a Home',
      subtitle: 'Flexible living options',
      mode: 'Rent' as PropertyMode,
      icon: <Key className="w-3.5 h-3.5" />,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBreAoeV66AUudso5RIyZ4yJOdaomwJPE-l-apuEi5dz8B5PBwNebChPV9hyzgFqo1njFNy9rRpILJ1s1AlW944IwnSeygjCyjZXtiNLoJulj-LVJcknDJclw3zZiWZ7DSaDvB4sdIPolR6hkdjxlyK9pXxu8wmpT5s8Es2CxdviqlIFHYERkpKtN-MWAASNRg_r-T3PKYUieQKxSrT1WrJFe2m0fIEnJHEpLpLMYrQ8UR8Il_SgmUJQg',
    },
    {
      id: 'projects',
      title: 'Explore Projects',
      subtitle: 'New launches & more',
      mode: 'Projects' as PropertyMode,
      icon: <Building2 className="w-3.5 h-3.5" />,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAjQZoHWrvUFg4p7D24uYFjxSe2_Rg57uCvWbs5krcpCSYSawFQZxbc0YWLZstovsKk_HS6dRtnK5PWjccgWT6s-qRQJXjytzQkbwJVcBgTd_Acs6U5fO-6rh2TbXpE_l_IcoOO9a8XpIMlNqzWsX_lweBfK6umoC0hlNWemS61ijOboc9RuR1bGFlBCiyLF5b9K7x2UPERs1UpsTmfqJHDBGSU_Mskhi-mqvGozp7vhk8T3x7k3IsqMw',
    },
    {
      id: 'commercial',
      title: 'Commercial Spaces',
      subtitle: 'For your business',
      mode: 'Commercial' as PropertyMode,
      icon: <Briefcase className="w-3.5 h-3.5" />,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDu_oDmvYkiP7xwFtl-WhWqhvXSgJOpmYRYcNWkqGaFtvIj43d_yvETsIxQsCxjkA36t69PFy2QsdxbC-FW8mUg--chIPyAGaZmnSR9fUIGLwYJKq5SqHqtPxyeSJgtabDrDxSUb7fQS19kwHmM780ipBZtVGvEltjREMopn76tFTAJA6UDwLnNAxz9XGa8UYiMSjXs_7XabszKeofnw7-dZPwpQ0qj0K1bN7jlDuO7Me2No5El74UvAA',
    },
    {
      id: 'land',
      title: 'Land & Plots',
      subtitle: 'Build your future',
      mode: 'Land' as PropertyMode,
      icon: <MountainSnow className="w-3.5 h-3.5" />,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCg2DcGQX55KpqfKur_zS4oJnRy_KMjy3ifjuIZ4CpmNds_htH3hWlErWY0DaSWGwbZlizJUfSd4Q-0xd9BfMxWYA67FwRBTFNRWCOQQykiiN5vcQJ4WNH_rU86fAWovEA-n5-nD4yc0ej01-LvipfMWJw5nrgmWE4y1jtXbIo_-KX8ToY_O9ZTDFnmoPOYSf25SXrp5r9CYUqP04iIKbn-h7-iMs98T-cYeQMirNGSq11-6OzyZMo-6w',
    },
    {
      id: 'invest',
      title: 'Investment Opportunities',
      subtitle: 'Grow your wealth',
      mode: 'Buy' as PropertyMode,
      icon: <TrendingUp className="w-3.5 h-3.5" />,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDsdARgA_eX2n6KnOkxdhYXhyAeMudOS3vP4Jul9hO2RCzUmfP0P9VS7pXttR0L8PAiTHiBTD1Bl6Uc2vjf4LT7h28-oSRMpuyl8t_kfuN00QFDITwp2iHWr6QjSlEV4K1Gyl3ZiX_4qpCbkGmS0k_optQjzlG0PWq0YQ7xnRTZYh54f3-DSLpGZ_qR7tM_8m2H0U3vbPqLvjf5Uc7I21llN_Gnc2cUAI6YUg8sFMHHFrSZ6vtuN3z_Kg',
    },
  ];

  return (
    <section id="explore-categories-section" className="py-14 sm:py-16 bg-white" data-purpose="category-row">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-3 border-b border-slate-100 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Explore Your Way
            </p>
            <div className="flex items-center space-x-3">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                What Are You Looking For?
              </h2>
              <span className="w-10 h-[2px] bg-amber-400 hidden sm:inline-block"></span>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Find the right property for your lifestyle, and goals.
            </p>
          </div>
          
          <button 
            onClick={() => onSelectCategory('Buy')}
            className="inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-700 group transition cursor-pointer"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* 6-Column Category Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(cat.mode, cat.title)}
              className="group relative rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm hover:shadow-md transition-all duration-300 flex flex-col cursor-pointer text-left transform hover:-translate-y-1"
            >
              <div className="h-32 w-full overflow-hidden relative">
                <img
                  alt={cat.title}
                  src={cat.image}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute bottom-2 left-2 w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs shadow-md">
                  {cat.icon}
                </div>
              </div>
              
              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition leading-snug">
                  {cat.title}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1">
                  {cat.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

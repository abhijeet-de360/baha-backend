import { Router } from 'express';
import colorRouter from '../Color/color.routes';
import sizeRouter from '../Size/size.routes';
import categoryRouter from '../Category/category.routes';
import heroSliderRouter from '../HeroSlider/heroSlider.routes';
import couponRouter from '../Coupon/coupon.routes';
import testimonialRouter from '../Testimonial/testimonial.routes';
import faqRouter from '../FAQ/faq.routes';
import adminRouter from '../Admin/admin.routes';
import settingsRouter from '../Settings/settings.routes';
import subCategoryRouter from '../SubCategory/subCategory.routes';
import sizeChartRouter from '../SizeChart/sizeChart.routes';
import productRouter from '../Product/product.routes';
import blogRouter from '../Blog/blog.routes';
import newsletterRouter from '../Newsletter/newsletter.routes';
import contactUsRouter from '../ContactUs/contactUs.routes';
import homePageBuilderRouter from '../HomePageBuilder/homePageBuilder.routes';
import reelRouter from '../Reel/reel.routes';
import userRouter from '../User/user.routes';
import kidsProfileRouter from '../KidsProfile/kidsProfile.routes';
import cartRouter from '../Cart/cart.routes';
import addressRouter from '../Address/address.routes';
import wishlistRouter from '../Wishlist/wishlist.routes';
import orderRouter from '../Order/order.routes';

const routes = Router();

// Admin routes
routes.use("/admin", adminRouter);

// Color routes
routes.use('/color', colorRouter);

// Size routes
routes.use("/size", sizeRouter);

// SizeChart routes
routes.use("/sizeChart", sizeChartRouter);

// Category routes
routes.use("/category", categoryRouter);

// Sub Category routes
routes.use("/subCategory", subCategoryRouter);

// Hero slider routes
routes.use("/heroBanner", heroSliderRouter);

// Coupon routes
routes.use("/coupon", couponRouter);

// Testimonial routes
routes.use("/testimonial", testimonialRouter);

// FAQ routes
routes.use("/faq", faqRouter);

// Settings routes
routes.use("/settings", settingsRouter);

// Product routes
routes.use("/product", productRouter);

// Blog routes
routes.use("/blog", blogRouter);

// Newsletter routes
routes.use("/newsletter", newsletterRouter);

// ContactUs routes
routes.use("/contactUs", contactUsRouter);

// HomePageBuilder routes
routes.use("/homePageBuilder", homePageBuilderRouter);

// Reel routes
routes.use("/reel", reelRouter);

// User routes
routes.use("/user", userRouter);

// KidsProfile routes
routes.use("/kidsProfile", kidsProfileRouter);

// Cart routes
routes.use("/cart", cartRouter);

// Address routes
routes.use("/address", addressRouter);

// Wishlist routes
routes.use("/wishlist", wishlistRouter);

// Order routes
routes.use("/order", orderRouter);

export default routes;

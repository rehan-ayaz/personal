/**
 * @file ProjectModal.jsx
 * @description Accessible services detail modal dialog with interactive triggers
 * and standardized dual-class naming convention (ra-*).
 */
import React from 'react';
import ButtonLabel from "./ButtonLabel";
import ProjectHighlights from './ProjectHighlights';
import { useSiteSection, useSiteContent } from '../data/SiteContent.jsx';



export default function ProjectModal(props) {
  const copy = useSiteSection('ProjectModal');
  const { projects } = useSiteContent();
  const foodDelivery = projects.find((project) => project.id === 'food-delivery');
  return (
    <>
    {/* ==================== [ Services popup Section Start ] ==================== */}
    <div className="ra-popup-overlay popup-overlay"></div>
    <div className="ra-popup-box-dash popup-box-dash">
        <div className="ra-top-right-data-services top-right-data-services">
            <img src={copy.mediaTopImage} alt={copy.textTopImage} loading="lazy" decoding="async" />
        </div>
        <div className="ra-bottom-right-data-services bottom-right-data-services">
            <img src={copy.mediaRightTop} alt={copy.textRightTop} loading="lazy" decoding="async" />
        </div>
        <div className="ra-popup-content popup-content">
            <div className="ra-container-popup container-popup">
                <div className="ra-index-design index-design">
                    <a href={copy.linkHero} className="ra-home-deta home-deta ra-close-popup close-popup">{copy.textHome}</a>
                    <img src={copy.mediaArrowPng} alt="" loading="lazy" decoding="async" />
                    <p className="ra-name-service name-service">{copy.textWordpressWebDevelopment}</p>
                </div>
                <div className="ra-text-title text-title zoom_in">
                    <h2 className="ra-second-heading second-heading">{copy.multilineDevelopingHighImpactWebsitesAndDigital}</h2>
                </div>
                <p className="ra-text-desc text-desc zoom_in">{copy.multilineWeCraftVisuallyStunningUserFocused}</p>
                <p className="ra-text-desc text-desc mb-0 zoom_in">{copy.multilineInTodaySDigitalLandscapeYour}</p>
                <div className="ra-image-design-under image-design-under zoom_in">
                    <img src={copy.mediaImageUnder} alt={copy.textImageUnder} loading="lazy" decoding="async" />
                </div>
                <h3 className="ra-deta-heading-sec deta-heading-sec">{copy.textOurWebDesignProcess}</h3>
                <p className="ra-text-data-desc text-data-desc fade_down">{copy.multilineWeStartByUnderstandingYourGoals}</p>
                <div className="ra-box-design-services-under box-design-services-under">
                    <div className="ra-design-box-project design-box-project zoom_in">
                        <h2 className="ra-data-font data-font">{copy.textDiscoveryResearch}</h2>
                        <span className="ra-data-desc-font data-desc-font">{copy.multilineWeStartByDivingDeepInto}</span>
                    </div>
                    <div className="ra-design-box-project design-box-project zoom_in">
                        <h2 className="ra-data-font data-font">{copy.textCustomDesign}</h2>
                        <span className="ra-data-desc-font data-desc-font">{copy.multilineYourWebsiteWillBeFullyResponsive}</span>
                    </div>
                    <div className="ra-design-box-project design-box-project zoom_in">
                        <h2 className="ra-data-font data-font">{copy.textWireFramePrototype}</h2>
                        <span className="ra-data-desc-font data-desc-font">{copy.multilineWeCraftIntuitiveWireframesAndInteractive}</span>
                    </div>
                    <div className="ra-design-box-project design-box-project zoom_in">
                        <h2 className="ra-data-font data-font">{copy.textSeoOptimization}</h2>
                        <span className="ra-data-desc-font data-desc-font">{copy.multilineWeCraftYourWebsiteWithProven}</span>
                    </div>
                    <div className="ra-design-box-project design-box-project zoom_in">
                        <h2 className="ra-data-font data-font">{copy.textTestingLaunch}</h2>
                        <span className="ra-data-desc-font data-desc-font">{copy.multilineBeforeLaunchWeMeticulouslyTestYour}</span>
                    </div>
                    <div className="ra-design-box-project design-box-project zoom_in">
                        <h2 className="ra-data-font data-font">{copy.textSupportMaintenance}</h2>
                        <span className="ra-data-desc-font data-desc-font">{copy.multilineLaunchIsJustTheBeginningOf}</span>
                    </div>
                </div>
                <div className="ra-box-image-design box-image-design row">
                    <div className="col-xl-6 col-lg-6 col-md-6">
                        <div className="ra-detail-image detail-image zoom_in">
                            <img src={copy.mediaImageUnder1} alt={copy.textImageUnder1} loading="lazy" decoding="async" />
                        </div>
                    </div>
                    <div className="col-xl-6 col-lg-6 col-md-6">
                        <div className="ra-detail-image detail-image zoom_in">
                            <img src={copy.mediaImageUnder2} alt={copy.textImageUnder2} loading="lazy" decoding="async" />
                        </div>
                    </div>
                </div>
                <p className="ra-text-data-desc text-data-desc fade_down">{copy.multilineAnUnknownPrinterOnceTookA}</p>
                <div className="ra-sec-text-desc sec-text-desc">
                    <h3 className="ra-deta-heading-sec deta-heading-sec">{copy.textWhyChooseUsForYourWeb}</h3>
                </div>
                <p className="ra-text-data-desc text-data-desc fade_down">{copy.multilineWeCraftCustomUserFocusedWebsites}</p>
                <div className="ra-data-mail-all data-mail-all">
                    <div className="ra-peralax-data-seted peralax-data-seted fade_down">
                        <div className="ra-image-tick image-tick">
                            <img src={copy.mediaArrowTicPng} alt="" loading="lazy" decoding="async" />
                        </div>
                        <div className="ra-text-tick text-tick">
                            <p className="ra-data-font data-font">{copy.textTailoredDesigns}</p>
                            <span className="ra-data-desc-font data-desc-font">{copy.textEachWebsiteIsUniquelyCraftedTo}</span>
                        </div>
                    </div>
                    <div className="ra-peralax-data-seted peralax-data-seted fade_down">
                        <div className="ra-image-tick image-tick">
                            <img src={copy.mediaArrowTicPng} alt="" loading="lazy" decoding="async" />
                        </div>
                        <div className="ra-text-tick text-tick">
                            <p className="ra-data-font data-font">{copy.textDeliveringSmooth}</p>
                            <span className="ra-data-desc-font data-desc-font">{copy.textWeCraftIntuitiveSeamlessExperiencesYour}</span>
                        </div>
                    </div>
                    <div className="ra-peralax-data-seted peralax-data-seted fade_down">
                        <div className="ra-image-tick image-tick">
                            <img src={copy.mediaArrowTicPng} alt="" loading="lazy" decoding="async" />
                        </div>
                        <div className="ra-text-tick text-tick">
                            <p className="ra-data-font data-font">{copy.textMobileFirstDesign}</p>
                            <span className="ra-data-desc-font data-desc-font">{copy.textInAMobileFirstWorldWe}</span>
                        </div>
                    </div>
                </div>
                <p className="ra-text-data-desc text-data-desc fade_down">{copy.multilineTurnYourWebsiteIntoYourHardest}
                </p>
                <div className="main-btn-stcoked">
                    <button type="button" className="circle-wrap" data-button-motion>
                        <span className="border-animate"></span>
                        <ButtonLabel><span className="close-btn">{copy.textClose}</span></ButtonLabel>
                    </button>
                </div>
            </div>
        </div>
    </div>
    {/* ==================== [ Project popup Section Start ] ==================== */}
    {foodDelivery && <div className="popup-box-dash-project">
        <div className="project-top-image">
            <img src={copy.mediaTopImage} alt={copy.textTopImage} loading="lazy" decoding="async" />
        </div>
        <div className="project-bottom-image">
            <img src={copy.mediaTopImage} alt={copy.textTopImage} loading="lazy" decoding="async" />
        </div>
        <div className="ra-popup-content popup-content">
            <div className="ra-container-popup container-popup">
                <div className="ra-index-design index-design">
                    <a href={copy.linkHero} className="ra-home-deta home-deta ra-close-popup close-popup">{copy.textHome}</a>
                    <img src={copy.mediaArrowPng} alt="" loading="lazy" decoding="async" />
                    <p className="ra-name-service name-service">{foodDelivery.title}</p>
                </div>
                <div className="image-design-under">
                    <img src={foodDelivery.desktopImg} alt={foodDelivery.title} loading="lazy" decoding="async" />
                </div>
                <div className="detail-project-under row">
                    <div className="col-xl-6 col-lg-6 col-md-12">
                        <div className="data-detail-project-socde">
                            <h2 className="second-heading mb-0">{foodDelivery.title}</h2>
                            <div className="desing-project-mag flex-wrap">
                                <span className="name-contru">{foodDelivery.category}</span>
                                <span className="name-contru">{foodDelivery.tag}</span>
                                <span className="name-contru">{foodDelivery.focus}</span>
                            </div>
                        </div>
                    </div>
                    <div className="col-xl-6 col-lg-6 col-md-12">
                        <div className="data-detail-project-socde made-project">
                            <p className="project-desc">{foodDelivery.desc}</p>
                            <div className="detail-over">
                                <div className="project-name-detail">
                                    <p>{copy.textProject}</p>
                                    <span>{foodDelivery.title}</span>
                                </div>
                                <div className="project-name-detail">
                                    <p>{copy.textPlatform}</p>
                                    <span>{foodDelivery.tag}</span>
                                </div>
                                <div className="project-name-detail">
                                    <p>{copy.textScope}</p>
                                    <span>{foodDelivery.focus}</span>
                                </div>
                                <div className="project-name-detail border-0 pb-0">
                                    <p>{copy.textTools}</p>
                                    <span>{foodDelivery.techStack.join(', ')}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <h3 className="ra-deta-heading-sec deta-heading-sec">{copy.textProjectGoals}</h3>
                <p className="text-data-desc">{foodDelivery.objective}</p>
                <div className="box-image-design data-wincd row">
                    <div className="col-xl-6 col-lg-6 col-md-6">
                        <div className="detail-image">
                            <img src={foodDelivery.desktopImg} alt={`${foodDelivery.title} desktop preview`} loading="lazy" decoding="async" />
                        </div>
                    </div>
                    <div className="col-xl-6 col-lg-6 col-md-6">
                        <div className="detail-image">
                            <img src={foodDelivery.mobileImg} alt={`${foodDelivery.title} mobile preview`} loading="lazy" decoding="async" />
                        </div>
                    </div>
                </div>
                <h3 className="ra-deta-heading-sec deta-heading-sec">{copy.textWhatIDid}</h3>
                <p className="text-data-desc">{foodDelivery.solution}</p>
                <ProjectHighlights highlights={foodDelivery.highlights} stackedOnTablet />
                <div className="line-design"></div>
                <a href={`/projects/${foodDelivery.slug}`} className="main-sec-design-hover">
                    <p>{copy.textViewCaseStudy}</p>
                    <h2 className="second-heading mb-1">{foodDelivery.title}</h2>
                    <div className="desing-project-mag flex-wrap">
                        <span className="name-contru">{foodDelivery.category}</span>
                        <span className="name-contru">{foodDelivery.focus}</span>
                    </div>
                </a>

                <div className="main-btn-stcoked">
                    <button type="button" className="circle-wrap" data-button-motion>
                        <span className="border-animate"></span>
                        <ButtonLabel><span className="close-btn">{copy.textClose}</span></ButtonLabel>
                    </button>
                </div>
            </div>
        </div>
    </div>}
    <script src="assets/js/jquery.min.js"></script>
    <script src="assets/js/bootstrap.bundle.min.js"></script>
    <script src="assets/js/slick.min.js"></script>
    <script src="assets/js/magnific-popup.js"></script>
    {/*  GSAP Core & Animation Plugins  */}
    <script src="assets/gsap-public/minified/gsap.min.js"></script>
    <script src="assets/gsap-public/minified/ScrollTrigger.min.js"></script>
    <script src="assets/gsap-public/minified/ScrollSmoother.min.js"></script>

    </>
  );
}

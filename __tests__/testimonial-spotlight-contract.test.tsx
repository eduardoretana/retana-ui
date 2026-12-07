import { describeTestimonialSpotlightContract } from "@/contracts/testimonial-spotlight.contract"
import { TestimonialSpotlight, type TestimonialSpotlightProps } from "@/registry/blocks/testimonial-spotlight"

describeTestimonialSpotlightContract("testimonial-spotlight", (props: TestimonialSpotlightProps) => (
  <TestimonialSpotlight {...props} />
))

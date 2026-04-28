const mongoose = require('mongoose');
const Tour = require('./tourModel');

const schema = new mongoose.Schema(
  {
    review: {
      type: String,
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now(),
    },
    tour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tour',
      required: [true, 'Review must belongs to a tour.'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Review must belongs to a user'],
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);
// this index for preventing duplicated reviews
schema.index({ tour: 1, user: 1 }, { unique: true });
schema.pre(/^find/, function (next) {
  this.populate({
    path: 'user',
    select: 'name photo ',
  });
});

schema.statics.calcAverageRatings = async function (tourId) {
  const stats = await this.aggregate([
    { $match: { tour: tourId } },
    {
      $group: {
        _id: '$tour',
        nRating: { $sum: 1 },
        avgRating: { $avg: '$rating' },
      },
    },
  ]);
  await Tour.findByIdAndUpdate(tourId, {
    ratingsQuantity: stats[0].nRating || 0,
    ratingsAverage: stats[0].avgRating || 4.5,
  });
  // console.log(stats);
};

schema.post('save', function () {
  //this points to current review
  this.constructor.calcAverageRatings(this.tour);
});
schema.pre(/^findOneAnd/, async function () {
  this.r = await this.findOne();
  // console.log(this.r);
});

schema.post(/^findOneAnd/, async function () {
  // this.r = await this.findOne(); dose NOT work here , query has already executed
  await this.r.constructor.calcAverageRatings(this.r.tour);
});

const Review = mongoose.model('Review', schema);
module.exports = Review;

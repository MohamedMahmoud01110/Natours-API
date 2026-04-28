/* eslint-disable prettier/prettier */
const mongoose = require('mongoose');

const slugify = require('slugify');
// const User = require('./userModel');
// const validator = require('validator');

const schema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'A tour must have a name'],
      unique: true,
      trim: true,
      maxlength: [40, 'A tour name must have less or equal 40 character'],
      minlength: [10, 'A tour name must have more or equal 10 character'],
      // validate: [validator.isAlpha, 'tour name must only contain characters'],
    },
    slug: String,
    duration: {
      type: Number,
      required: [true, 'A tour must have a duration'],
    },
    maxGroupSize: {
      type: Number,
      required: [true, 'A tour must have a max group size'],
    },
    difficulty: {
      type: String,
      required: [true, 'A tour must have a difficulty'],
      enum: {
        values: ['easy', 'medium', 'difficult'],
        message: 'Difficulty is either: easy, medium, difficult',
      },
    },
    ratingsAverage: {
      type: Number,
      default: 4.5,
      required: [true, 'A tour must have a rating'],
      min: [1, 'rating must be above 1.0'],
      max: [5, 'rating must be below 5.0'],
      set: (val) => Math.round(val * 10) / 10,
    },
    ratingsQuantity: {
      type: Number,
      default: 0,
    },
    price: Number,
    priceDiscount: {
      type: Number,
      default: 0,
      validate: {
        validator: function (val) {
          // this only points to current doc on new document creation
          return val < this.price;
        },
        message: 'Discount price ({VALUE}) should be below regular price',
      },
    },
    summary: {
      type: String,
      trim: true,
      required: [true, 'A tour must have a summary'],
    },
    description: {
      type: String,
      trim: true,
    },
    imageCover: {
      type: String,
    },
    images: [String],
    createdAt: {
      type: Date,
      default: Date.now(),
    },
    startDates: [Date],
    secretTour: {
      type: Boolean,
      default: false,
    },
    startLocation: {
      // GeoJSON
      type: {
        type: String,
        default: 'Point',
        enum: ['Point'],
      },
      coordinates: [Number],
      address: String,
      description: String,
    },
    locations: [
      {
        type: {
          type: String,
          default: 'Point',
          enum: ['Point'],
        },
        coordinates: [Number],
        address: String,
        description: String,
        day: Number,
      },
    ],
    //ref
    guides: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
      },
    ],
    // reviews: [
    //   {
    //     type: mongoose.Schema.ObjectId,
    //     ref: 'Review',
    //   },
    // ],
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

//index
// schema.index({ price: 1 });
schema.index({ price: 1, ratingsAverage: -1 });
schema.index({ startLocation: '2dsphere' });

schema.virtual('durationWeeks').get(function () {
  return this.duration / 7;
});
//DOCUMENT MIDDLEWARE
schema.pre('save', async function () {
  // console.log(this);
  this.slug = slugify(this.name, { lower: true });
});

// virtual populate
schema.virtual('reviews', {
  ref: 'Review',
  foreignField: 'tour',
  localField: '_id',
});

schema.pre('findOneAndUpdate', async function () {
  const update = this.getUpdate();

  if (update.name) {
    update.slug = slugify(update.name, { lower: true });
  }

  // next();
});
// embedding guide into tour
// schema.pre('save', async function (next) {
//   const guidesPromises = this.guides.map(async (id) => await User.findById(id));
//   this.guides = await Promise.all(guidesPromises);
//   next();
// });

// document middleware : runs  before .save() and .create() not update
// eslint-disable-next-line prefer-arrow-callback
// schema.pre('save', function (next) {
//   console.log('will save document...');
//   next();
// });

// eslint-disable-next-line prefer-arrow-callback
// schema.post('save', function (doc, next) {
//   console.log(doc);
//   next();
// });

// QUERY MIDDLEWARE
// this find instead find , findById, findByIdAndUpdate, findByIdAndDelete
schema.pre(/^find/, async function () {
  this.where({ secretTour: { $ne: true } });
  this.start = new Date();
  // next();
});

schema.pre(/^find/, async function () {
  this.populate({
    path: 'guides',
    select: '-__v -passwordChangedAt',
  });

  // next();
});

// schema.post(/^find/, function (docs, next) {
// console.log(`Query took ${Date.now() - this.start} milliseconds!`);
//   next();
// });

//AGGREGATION MIDDLEWARE
// schema.pre('aggregate', function (next) {
//   this.pipeline().unshift({ $match: { secretTour: { $ne: true } } });
//   // console.log(this.pipeline());
//   next();
// });

const Tour = mongoose.model('Tour', schema);
// eslint-disable-next-line prettier/prettier
module.exports = Tour;

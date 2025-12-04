import * as tf from '@tensorflow/tfjs';

export const createAndTrainModel = async (): Promise<tf.LayersModel> => {
  const model = tf.sequential({
    layers: [
      tf.layers.dense({
        inputShape: [3],
        units: 8,
        activation: 'relu'
      }),
      tf.layers.dense({
        units: 1,
        activation: 'sigmoid'
      })
    ]
  });

  model.compile({
    optimizer: 'adam',
    loss: 'binaryCrossentropy',
    metrics: ['accuracy']
  });

  const trainingData = [
    [90, 12, 0.2],
    [120, 5, 0.3],
    [150, 2, 0.6],
    [140, 0, 0.7],
    [100, 1, 0.5],
    [180, 15, 1.0],
    [85, 10, 0.2],
    [160, 1, 0.8],
    [95, 14, 0.3],
    [145, 3, 0.6]
  ];

  const labels = [0, 0, 1, 1, 1, 0, 0, 1, 0, 1];

  const xs = tf.tensor2d(trainingData);
  const ys = tf.tensor2d(labels, [labels.length, 1]);

  await model.fit(xs, ys, {
    epochs: 50,
    verbose: 0
  });

  xs.dispose();
  ys.dispose();

  return model;
};

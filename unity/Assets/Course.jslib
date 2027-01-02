mergeInto(LibraryManager.library, {
  ReadCourse: function (ptr) {
    var c=Module.canvas, data=c.frame;
    if(!data) return 0;
    HEAPF32.set(data,ptr>>2);
    c.rendered=true;
    return 1;
  }
});
